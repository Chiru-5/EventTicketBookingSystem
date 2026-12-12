import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Events from "./Events";
import { getEvents } from "../services/event.service";
import type { EventItem } from "../types";

jest.mock("../services/event.service", () => ({
  getEvents: jest.fn(),
  getEventById: jest.fn(),
  createEvent: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
}));

const sampleEvents: EventItem[] = [
  {
    id: "evt-1",
    eventCode: "TECH-01",
    name: "Tech Conference 2026",
    venue: "Convention Center",
    category: "Technology",
    dateTime: "2026-12-20T10:00:00.000Z",
    ticketPrice: "500.00",
    totalSeats: 100,
    availableSeats: 40,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "evt-2",
    eventCode: "MUS-01",
    name: "Music Festival",
    venue: "City Arena",
    category: "Music",
    dateTime: "2026-12-25T15:00:00.000Z",
    ticketPrice: "800.00",
    totalSeats: 200,
    availableSeats: 120,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

describe("Events Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getEvents).mockResolvedValue({
      success: true,
      message: "Events retrieved successfully",
      data: sampleEvents,
    });
  });

  test("shows loading indicator while fetching events", () => {
    jest.mocked(getEvents).mockImplementation(() => new Promise(() => {}));

    render(
      <MemoryRouter>
        <Events />
      </MemoryRouter>
    );

    expect(screen.getByText("Loading events...")).toBeInTheDocument();
  });

  test("displays heading, filters, and events fetched from the backend", async () => {
    render(
      <MemoryRouter>
        <Events />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Discover Events" })
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Search events by name...")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Filter by category" })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Filter by date")).toBeInTheDocument();

    expect(await screen.findByText("Tech Conference 2026")).toBeInTheDocument();
    expect(screen.getByText("Convention Center")).toBeInTheDocument();
    expect(screen.getByText("40 seats available")).toBeInTheDocument();
    expect(screen.getByText("Music Festival")).toBeInTheDocument();
  });

  test("passes search, category, and date filters to getEvents API", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Events />
      </MemoryRouter>
    );

    await screen.findByText("Tech Conference 2026");

    await user.type(
      screen.getByPlaceholderText("Search events by name..."),
      "Music"
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Filter by category" }),
      "Music"
    );
    await user.type(screen.getByLabelText("Filter by date"), "2026-12-25");

    await waitFor(() => {
      expect(getEvents).toHaveBeenLastCalledWith({
        search: "Music",
        category: "Music",
        date: "2026-12-25",
      });
    });
  });

  test("displays empty state when backend returns no events", async () => {
    jest.mocked(getEvents).mockResolvedValue({
      success: true,
      message: "Events retrieved successfully",
      data: [],
    });

    render(
      <MemoryRouter>
        <Events />
      </MemoryRouter>
    );

    expect(await screen.findByText("No events found.")).toBeInTheDocument();
  });

  test("displays error state and retries when API call fails", async () => {
    const user = userEvent.setup();

    jest
      .mocked(getEvents)
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce({
        success: true,
        message: "Events retrieved successfully",
        data: sampleEvents,
      });

    render(
      <MemoryRouter>
        <Events />
      </MemoryRouter>
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Failed to load events. Please try again."
    );

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Tech Conference 2026")).toBeInTheDocument();
  });
});
