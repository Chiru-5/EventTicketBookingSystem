function Events() {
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
                    />
                </div>
                {/* Upcoming Events section */}
                <section className="mt-12">
                    <h2 className="text-2xl font-bold text-[#172B4D]">
                        Upcoming Events
                    </h2>
                </section>
            </div>
        </main>
    );
}

export default Events;