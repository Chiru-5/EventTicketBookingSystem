interface EventCardProps {
  name: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
}

function EventCard({
  name,
  category,
  dateTime,
  ticketPrice,
}: EventCardProps) {
  return (
    <article className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-[#4263EB]">
        {category}
      </span>

      <h3 className="mt-4 text-xl font-semibold text-[#172B4D]">
        {name}
      </h3>

      <p className="mt-3 text-sm text-[#64748B]">
        {new Date(dateTime).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        })}
      </p>

      <p className="mt-4 text-lg font-bold text-[#172B4D]">
        ₹{ticketPrice}
      </p>
    </article>
  );
}

export default EventCard;