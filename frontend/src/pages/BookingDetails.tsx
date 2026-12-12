import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { cancelBooking, getBookingById } from "../services/booking.service";
import { getApiErrorMessage } from "../services/api";
import type { BookingWithEvent } from "../types";

function BookingDetails() {
  const { id } = useParams<{ id: string }>();

  const [booking, setBooking] = useState<BookingWithEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    getBookingById(id)
      .then((response) => {
        if (!active) return;
        setBooking(response.data);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(getApiErrorMessage(err, "Booking not found"));
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleCancel = async () => {
    if (!booking) return;
    setCancelling(true);
    setActionError("");
    try {
      const response = await cancelBooking(booking.id);
      setBooking(response.data);
      setConfirming(false);
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "Failed to cancel booking."));
      setConfirming(false);
    } finally {
      setCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
        <p className="py-20 text-center text-[#64748B]">
          Loading booking details...
        </p>
      </main>
    );
  }

  if (error || !booking) {
    return (
      <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-red-600" role="alert">
            {error || "Booking not found"}
          </p>
          <Link
            to="/my-bookings"
            className="mt-6 inline-block rounded-lg bg-[#4263EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Back to My Bookings
          </Link>
        </div>
      </main>
    );
  }

  const isConfirmed = booking.status === "CONFIRMED";

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/my-bookings"
          className="text-sm font-medium text-[#4263EB] hover:underline"
        >
          &larr; Back to My Bookings
        </Link>

        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isConfirmed
                  ? "bg-green-50 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {booking.status}
            </span>
            <span className="text-xs text-[#64748B]">{booking.id}</span>
          </div>

          <h1 className="mt-4 text-3xl font-bold text-[#172B4D]">
            {booking.event.name}
          </h1>

          <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-[#172B4D]">Venue</dt>
              <dd className="text-[#64748B]">{booking.event.venue}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#172B4D]">Category</dt>
              <dd className="text-[#64748B]">{booking.event.category}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#172B4D]">Event Date</dt>
              <dd className="text-[#64748B]">
                {new Date(booking.event.dateTime).toLocaleString("en-US", {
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
              <dt className="font-semibold text-[#172B4D]">Booked At</dt>
              <dd className="text-[#64748B]">
                {new Date(booking.bookedAt).toLocaleString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                })}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#172B4D]">Tickets</dt>
              <dd className="text-[#64748B]">{booking.tickets}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#172B4D]">Total Price</dt>
              <dd className="text-base font-bold text-[#172B4D]">
                ₹{Number(booking.totalPrice)}
              </dd>
            </div>
          </dl>

          {actionError && (
            <p className="mt-6 text-sm text-red-600" role="alert">
              {actionError}
            </p>
          )}

          {isConfirmed && (
            <div className="mt-8 flex flex-wrap gap-3">
              {confirming ? (
                <>
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={() => void handleCancel()}
                    className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                  >
                    {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-[#64748B] hover:bg-gray-50"
                  >
                    Keep Booking
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default BookingDetails;
