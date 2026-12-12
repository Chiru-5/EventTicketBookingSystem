import { useCallback, useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { getEvents } from "../services/event.service";
import { getApiErrorMessage } from "../services/api";
import type { EventItem } from "../types";

function Events() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDate, setSelectedDate] = useState("");

  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError("");
    setReloadCount((count) => count + 1);
  }, []);

  useEffect(() => {
    let active = true;

    getEvents({
      search: searchTerm,
      category: selectedCategory,
      date: selectedDate,
    })
      .then((response) => {
        if (!active) return;
        setEvents(response.data);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          getApiErrorMessage(err, "Failed to load events. Please try again.")
        );
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchTerm, selectedCategory, selectedDate, reloadCount]);

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-[#172B4D]">Discover Events</h1>
        <p className="mt-2 text-[#64748B]">
          Find events and book your next experience.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="search-events"
              className="mb-2 block text-sm font-medium text-[#172B4D]"
            >
              Search events
            </label>
            <input
              id="search-events"
              type="text"
              placeholder="Search events by name..."
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-[#172B4D] outline-none transition focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="category-filter"
              className="mb-2 block text-sm font-medium text-[#172B4D]"
            >
              Filter by category
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-[#172B4D] outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
            >
              <option value="All">All Categories</option>
              <option value="Technology">Technology</option>
              <option value="Music">Music</option>
              <option value="Business">Business</option>
              <option value="Workshop">Workshop</option>
              <option value="Sports">Sports</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="date-filter"
              className="mb-2 block text-sm font-medium text-[#172B4D]"
            >
              Filter by date
            </label>
            <input
              id="date-filter"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-[#172B4D] outline-none focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
            />
          </div>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-[#172B4D]">Upcoming Events</h2>

          <div className="mt-6">
            {isLoading ? (
              <p className="py-10 text-center text-[#64748B]">
                Loading events...
              </p>
            ) : error ? (
              <div
                className="rounded-xl border border-red-100 bg-red-50 p-6 text-center"
                role="alert"
              >
                <p className="text-sm text-red-700">{error}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="mt-4 rounded-lg bg-[#4263EB] px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  Retry
                </button>
              </div>
            ) : events.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <EventCard
                    key={event.id}
                    id={event.id}
                    name={event.name}
                    category={event.category}
                    venue={event.venue}
                    dateTime={event.dateTime}
                    ticketPrice={event.ticketPrice}
                    availableSeats={event.availableSeats}
                  />
                ))}
              </div>
            ) : (
              <p className="py-10 text-center text-[#64748B]">
                No events found.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default Events;
