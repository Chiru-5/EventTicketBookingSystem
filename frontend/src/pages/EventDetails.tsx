import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { getEventById } from "../services/event.service";
import { createBooking } from "../services/booking.service";
import { getApiErrorMessage } from "../services/api";
import type { Booking, EventItem } from "../types";

function EventDetails() {
  const { id } = useParams<{ id: string }>();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isPastEvent, setIsPastEvent] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [tickets, setTickets] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null
  );

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;

    getEventById(id)
      .then((response) => {
        if (!active) return;
        setEvent(response.data);
        setIsPastEvent(new Date(response.data.dateTime).getTime() <= Date.now());
        setLoadError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(
          getApiErrorMessage(err, "Failed to load event details.")
        );
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleBook = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!event) return;

    setBookingError("");

    if (!Number.isInteger(tickets) || tickets < 1) {
      setBookingError("Please enter a valid ticket quantity.");
      return;
    }

    if (tickets > event.availableSeats) {
      setBookingError(`Only ${event.availableSeats} seats are available.`);
      return;
    }

    setIsBooking(true);
    try {
      const response = await createBooking({ eventId: event.id, tickets });
      setConfirmedBooking(response.data);

      try {
        const refreshed = await getEventById(event.id);
        setEvent(refreshed.data);
      } catch {
        setEvent({
          ...event,
          availableSeats: Math.max(0, event.availableSeats - tickets),
        });
      }
    } catch (err: unknown) {
      setBookingError(
        getApiErrorMessage(err, "Booking failed. Please try again.")
      );
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
        <p className="py-20 text-center text-[#64748B]">
          Loading event details...
        </p>
      </main>
    );
  }

  if (loadError || !event) {
    return (
      <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-red-600" role="alert">
            {loadError || "Event not found"}
          </p>
          <Link
            to="/events"
            className="mt-6 inline-block rounded-lg bg-[#4263EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Back to Events
          </Link>
        </div>
      </main>
    );
  }

  const unitPrice = Number(event.ticketPrice);
  const totalPrice = unitPrice * (Number.isFinite(tickets) ? tickets : 0);
  const isSoldOut = event.availableSeats <= 0;

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/events"
          className="text-sm font-medium text-[#4263EB] hover:underline"
        >
          &larr; Back to Events
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <section className="rounded-2xl bg-white p-6 shadow-sm md:col-span-2 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-[#4263EB]">
                {event.category}
              </span>
              <span className="text-xs font-medium text-[#64748B]">
                {event.eventCode}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold text-[#172B4D]">
              {event.name}
            </h1>

            <dl className="mt-6 space-y-3 text-sm text-[#64748B]">
              <div>
                <dt className="font-semibold text-[#172B4D]">Venue</dt>
                <dd>{event.venue}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#172B4D]">Date &amp; Time</dt>
                <dd>
                  {new Date(event.dateTime).toLocaleString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "UTC",
                  })}{" "}
                  UTC
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#172B4D]">Availability</dt>
                <dd>
                  {isSoldOut ? (
                    <span className="font-medium text-red-600">Sold out</span>
                  ) : (
                    <span>
                      {event.availableSeats} of {event.totalSeats} seats
                      available
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#172B4D]">Price</dt>
                <dd className="text-base font-bold text-[#172B4D]">
                  ₹{unitPrice} per ticket
                </dd>
              </div>
            </dl>
          </section>

          <aside className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#172B4D]">Book Tickets</h2>

            {confirmedBooking ? (
              <div className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-green-800">
                <p className="font-semibold">Booking confirmed!</p>
                <p className="mt-2">Booking ID: {confirmedBooking.id}</p>
                <p>Tickets: {confirmedBooking.tickets}</p>
                <p>Total paid: ₹{Number(confirmedBooking.totalPrice)}</p>
                <Link
                  to="/my-bookings"
                  className="mt-4 inline-block rounded-lg bg-[#4263EB] px-4 py-2 font-medium text-white transition hover:bg-blue-700"
                >
                  View My Bookings
                </Link>
              </div>
            ) : (
              <form onSubmit={handleBook} noValidate className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="ticket-quantity"
                    className="mb-2 block text-sm font-medium text-[#172B4D]"
                  >
                    Number of tickets
                  </label>
                  <input
                    id="ticket-quantity"
                    type="number"
                    min={1}
                    max={Math.max(1, event.availableSeats)}
                    disabled={isSoldOut || isPastEvent}
                    value={tickets}
                    onChange={(e) => setTickets(Number(e.target.value))}
                    className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-[#172B4D] outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20 disabled:bg-gray-100"
                  />
                </div>

                <p className="text-lg font-bold text-[#172B4D]">
                  Total: ₹{totalPrice}
                </p>

                {isPastEvent && (
                  <p className="text-sm text-red-600" role="alert">
                    Cannot book tickets for a past event
                  </p>
                )}

                {bookingError && (
                  <p className="text-sm text-red-600" role="alert">
                    {bookingError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isBooking || isSoldOut || isPastEvent}
                  className="w-full rounded-lg bg-[#4263EB] py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSoldOut
                    ? "Sold Out"
                    : isBooking
                    ? "Booking..."
                    : "Book Tickets"}
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

export default EventDetails;
