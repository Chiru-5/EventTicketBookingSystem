import { Link } from "react-router-dom";

interface EventCardProps {
  id?: string;
  name: string;
  category: string;
  venue?: string;
  dateTime: string;
  ticketPrice: number | string;
  availableSeats?: number;
}

function EventCard({
  id,
  name,
  category,
  venue,
  dateTime,
  ticketPrice,
  availableSeats,
}: EventCardProps) {
  const numericPrice = Number(ticketPrice);

  return (
    <article className="flex flex-col rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <span className="inline-block w-fit rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-[#4263EB]">
        {category}
      </span>

      <h3 className="mt-4 text-xl font-semibold text-[#172B4D]">{name}</h3>

      {venue && <p className="mt-2 text-sm text-[#64748B]">{venue}</p>}

      <p className="mt-2 text-sm text-[#64748B]">
        {new Date(dateTime).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        })}
      </p>

      {availableSeats !== undefined && (
        <p
          className={`mt-2 text-sm font-medium ${
            availableSeats > 0 ? "text-green-700" : "text-red-600"
          }`}
        >
          {availableSeats > 0
            ? `${availableSeats} seats available`
            : "Sold out"}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between pt-4">
        <p className="text-lg font-bold text-[#172B4D]">₹{numericPrice}</p>

        {id && (
          <Link
            to={`/events/${id}`}
            className="rounded-lg bg-[#4263EB] px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            View Details
          </Link>
        )}
      </div>
    </article>
  );
}

export default EventCard;
