import EventCard from "../components/EventCard";
import { useState } from "react";

function Events() {

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    const events = [
        {
            id: 1,
            name: "Tech Conference 2026",
            category: "Technology",
            dateTime: "2026-12-20T10:00:00.000Z",
            ticketPrice: 500,
        },
        {
            id: 2,
            name: "Music Festival",
            category: "Music",
            dateTime: "2026-12-25T15:00:00.000Z",
            ticketPrice: 800,
        },
        {
            id: 3,
            name: "Startup Networking Event",
            category: "Business",
            dateTime: "2026-12-28T09:00:00.000Z",
            ticketPrice: 300,
        },
    ];

    const filteredEvents = events.filter((event) => {
        const matchesSearch = event.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            event.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });
    return (
        <main className="min-h-screen bg-[#F5F6F8] px-8 py-10">
            <div className="mx-auto max-w-7xl">
                <h1 className="text-3xl font-bold text-[#172B4D]">
                    Discover Events
                </h1>

                <p className="mt-2 text-[#64748B]">
                    Find events and book your next experience.
                </p>

                {/* Event search input */}
                <div className="mt-8 max-w-xl">
                    <input
                        type="text"
                        placeholder="Search events by name..."
                        className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-[#172B4D] outline-none transition focus:border-[#4263EB] focus:ring-2 focus:ring-[#4263EB]/20"
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />
                </div>

                <div className="mt-4 max-w-xl">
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
                    </select>
                </div>
                {/* Upcoming Events section */}
                <section className="mt-12">
                    <h2 className="text-2xl font-bold text-[#172B4D]">
                        Upcoming Events
                    </h2>

                    {/* Display event cards in a responsive grid */}
                    <div className="mt-6">
                        {filteredEvents.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {filteredEvents.map((event) => (
                                    <EventCard
                                        key={event.id}
                                        name={event.name}
                                        category={event.category}
                                        dateTime={event.dateTime}
                                        ticketPrice={event.ticketPrice}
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