import { useState } from "react";
import type { FormEvent } from "react";
import type { EventItem, EventPayload } from "../types";

interface EventFormProps {
  initialEvent?: EventItem | null;
  isSubmitting: boolean;
  error: string;
  onSubmit: (payload: EventPayload) => Promise<void>;
  onCancel: () => void;
}

function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 16);
}

function EventForm({
  initialEvent,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? "");
  const [name, setName] = useState(initialEvent?.name ?? "");
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [category, setCategory] = useState(
    initialEvent?.category ?? "Technology"
  );
  const [dateTime, setDateTime] = useState(
    initialEvent ? toDateTimeLocal(initialEvent.dateTime) : ""
  );
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent ? String(Number(initialEvent.ticketPrice)) : "500"
  );
  const [totalSeats, setTotalSeats] = useState(
    initialEvent ? String(initialEvent.totalSeats) : "100"
  );
  const [validationError, setValidationError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError("");

    const parsedDate = new Date(dateTime);
    const parsedPrice = Number(ticketPrice);
    const parsedSeats = Number(totalSeats);

    if (!eventCode.trim()) {
      setValidationError("Event code is required.");
      return;
    }
    if (name.trim().length < 2) {
      setValidationError("Event name must be at least 2 characters.");
      return;
    }
    if (!venue.trim()) {
      setValidationError("Venue is required.");
      return;
    }
    if (!dateTime || Number.isNaN(parsedDate.getTime())) {
      setValidationError("Please provide a valid date and time.");
      return;
    }
    if (parsedDate.getTime() <= Date.now()) {
      setValidationError("Event date must be in the future.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setValidationError("Ticket price must be greater than zero.");
      return;
    }
    if (!Number.isInteger(parsedSeats) || parsedSeats <= 0) {
      setValidationError("Total seats must be a positive integer.");
      return;
    }

    await onSubmit({
      eventCode: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim(),
      dateTime: parsedDate.toISOString(),
      ticketPrice: parsedPrice,
      totalSeats: parsedSeats,
    });
  };

  const displayError = validationError || error;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-xl font-bold text-[#172B4D]">
        {initialEvent ? "Edit Event" : "Create Event"}
      </h2>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="eventCode"
            className="mb-1.5 block text-sm font-medium text-[#172B4D]"
          >
            Event Code
          </label>
          <input
            id="eventCode"
            type="text"
            required
            value={eventCode}
            onChange={(e) => setEventCode(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
          />
        </div>

        <div>
          <label
            htmlFor="eventName"
            className="mb-1.5 block text-sm font-medium text-[#172B4D]"
          >
            Event Name
          </label>
          <input
            id="eventName"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
          />
        </div>

        <div>
          <label
            htmlFor="venue"
            className="mb-1.5 block text-sm font-medium text-[#172B4D]"
          >
            Venue
          </label>
          <input
            id="venue"
            type="text"
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="mb-1.5 block text-sm font-medium text-[#172B4D]"
          >
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
          >
            <option value="Technology">Technology</option>
            <option value="Music">Music</option>
            <option value="Business">Business</option>
            <option value="Workshop">Workshop</option>
            <option value="Sports">Sports</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="dateTime"
            className="mb-1.5 block text-sm font-medium text-[#172B4D]"
          >
            Date &amp; Time
          </label>
          <input
            id="dateTime"
            type="datetime-local"
            required
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
          />
        </div>

        <div>
          <label
            htmlFor="ticketPrice"
            className="mb-1.5 block text-sm font-medium text-[#172B4D]"
          >
            Ticket Price
          </label>
          <input
            id="ticketPrice"
            type="number"
            min="1"
            step="0.01"
            required
            value={ticketPrice}
            onChange={(e) => setTicketPrice(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
          />
        </div>

        <div>
          <label
            htmlFor="totalSeats"
            className="mb-1.5 block text-sm font-medium text-[#172B4D]"
          >
            Total Seats
          </label>
          <input
            id="totalSeats"
            type="number"
            min="1"
            step="1"
            required
            value={totalSeats}
            onChange={(e) => setTotalSeats(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
          />
        </div>
      </div>

      {displayError && (
        <p className="mt-4 text-sm text-red-600" role="alert">
          {displayError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-[#4263EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save Event"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-[#64748B] hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default EventForm;
