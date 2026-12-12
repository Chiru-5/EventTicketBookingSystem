import { describe, test, expect } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EventCard from "./EventCard";

describe("EventCard", () => {
  test("displays the event name", () => {
    render(
      <MemoryRouter>
        <EventCard
          name="Tech Conference 2026"
          category="Technology"
          dateTime="2026-12-20T10:00:00.000Z"
          ticketPrice={500}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Tech Conference 2026")).toBeInTheDocument();
  });

  test("displays the event category", () => {
    render(
      <MemoryRouter>
        <EventCard
          name="Tech Conference 2026"
          category="Technology"
          dateTime="2026-12-20T10:00:00.000Z"
          ticketPrice={500}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Technology")).toBeInTheDocument();
  });

  test("displays the event date", () => {
    render(
      <MemoryRouter>
        <EventCard
          name="Tech Conference 2026"
          category="Technology"
          dateTime="2026-12-20T10:00:00.000Z"
          ticketPrice={500}
        />
      </MemoryRouter>
    );

    expect(screen.getByText(/December 20, 2026/)).toBeInTheDocument();
  });

  test("displays the ticket price", () => {
    render(
      <MemoryRouter>
        <EventCard
          name="Tech Conference 2026"
          category="Technology"
          dateTime="2026-12-20T10:00:00.000Z"
          ticketPrice={500}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("₹500")).toBeInTheDocument();
  });

  test("displays venue, available seats, and details link when provided", () => {
    render(
      <MemoryRouter>
        <EventCard
          id="evt-1"
          name="Tech Conference 2026"
          category="Technology"
          venue="Grand Hall"
          dateTime="2026-12-20T10:00:00.000Z"
          ticketPrice="500.00"
          availableSeats={42}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Grand Hall")).toBeInTheDocument();
    expect(screen.getByText("42 seats available")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Details" })).toHaveAttribute(
      "href",
      "/events/evt-1"
    );
  });
});
