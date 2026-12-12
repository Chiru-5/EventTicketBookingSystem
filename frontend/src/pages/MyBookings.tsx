import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cancelBooking, getMyBookings } from "../services/booking.service";
import { getApiErrorMessage } from "../services/api";
import type { BookingWithEvent } from "../types";

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

function MyBookings() {
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [fetchedAt, setFetchedAt] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;

    getMyBookings()
      .then((response) => {
        if (!active) return;
        setBookings(response.data);
        setFetchedAt(Date.now());
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          getApiErrorMessage(err, "Failed to load your bookings.")
        );
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadCount]);

  const handleConfirmCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    setActionError("");
    setSuccessMessage("");

    try {
      await cancelBooking(bookingId);
      setSuccessMessage("Booking cancelled successfully.");
      setConfirmingId(null);
      setReloadCount((count) => count + 1);
    } catch (err: unknown) {
      setActionError(
        getApiErrorMessage(err, "Failed to cancel booking.")
      );
      setConfirmingId(null);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-[#172B4D]">My Bookings</h1>
        <p className="mt-2 text-[#64748B]">
          View your ticket history and manage cancellations.
        </p>

        {successMessage && (
          <p
            className="mt-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700"
            role="status"
          >
            {successMessage}
          </p>
        )}

        {actionError && (
          <p
            className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {actionError}
          </p>
        )}

        <div className="mt-8">
          {isLoading ? (
            <p className="py-10 text-center text-[#64748B]">
              Loading bookings...
            </p>
          ) : error ? (
            <div
              className="rounded-xl border border-red-100 bg-red-50 p-6 text-center"
              role="alert"
            >
              <p className="text-sm text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  setError("");
                  setReloadCount((count) => count + 1);
                }}
                className="mt-4 rounded-lg bg-[#4263EB] px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
              <p className="text-[#64748B]">You have no bookings yet.</p>
              <Link
                to="/events"
                className="mt-4 inline-block rounded-lg bg-[#4263EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Explore Events
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const isConfirmed = booking.status === "CONFIRMED";
                const eligibleHint =
                  isConfirmed &&
                  new Date(booking.event.dateTime).getTime() - fetchedAt >
                    TWELVE_HOURS_MS;

                return (
                  <article
                    key={booking.id}
                    className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isConfirmed
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {booking.status}
                          </span>
                          <span className="text-xs text-[#64748B]">
                            Booked on{" "}
                            {new Date(booking.bookedAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                                timeZone: "UTC",
                              }
                            )}
                          </span>
                        </div>

                        <h2 className="mt-3 text-xl font-semibold text-[#172B4D]">
                          {booking.event.name}
                        </h2>
                        <p className="mt-1 text-sm text-[#64748B]">
                          {booking.event.venue}
                        </p>
                        <p className="mt-1 text-sm text-[#64748B]">
                          Tickets: {booking.tickets}
                        </p>
                        <p className="mt-2 text-base font-bold text-[#172B4D]">
                          ₹{Number(booking.totalPrice)}
                        </p>
                        {isConfirmed && !eligibleHint && (
                          <p className="mt-2 text-xs text-amber-700">
                            Cancellation is only allowed more than 12 hours
                            before the event.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          to={`/my-bookings/${booking.id}`}
                          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-[#172B4D] transition hover:border-[#4263EB] hover:text-[#4263EB]"
                        >
                          View Details
                        </Link>

                        {isConfirmed &&
                          (confirmingId === booking.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={cancellingId === booking.id}
                                onClick={() =>
                                  void handleConfirmCancel(booking.id)
                                }
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                              >
                                {cancellingId === booking.id
                                  ? "Cancelling..."
                                  : "Confirm Cancellation"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmingId(null)}
                                className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-[#64748B] hover:bg-gray-50"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmingId(booking.id)}
                              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                              Cancel Booking
                            </button>
                          ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default MyBookings;
