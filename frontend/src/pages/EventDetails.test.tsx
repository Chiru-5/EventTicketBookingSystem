import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import EventDetails from "./EventDetails";
import { getEventById } from "../services/event.service";
import { createBooking } from "../services/booking.service";
import type { EventItem } from "../types";

jest.mock("../services/event.service", () => ({
  getEvents: jest.fn(),
  getEventById: jest.fn(),
  createEvent: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
}));

jest.mock("../services/booking.service", () => ({
  createBooking: jest.fn(),
  getMyBookings: jest.fn(),
  getBookingById: jest.fn(),
  cancelBooking: jest.fn(),
}));

const futureEvent: EventItem = {
  id: "evt-uuid-1",
  eventCode: "TECH-01",
  name: "Tech Conference 2027",
  venue: "Grand Hall",
  category: "Technology",
  dateTime: "2027-06-20T10:00:00.000Z",
  ticketPrice: "500.00",
  totalSeats: 100,
  availableSeats: 5,
  createdAt: "2026-12-01T00:00:00.000Z",
};

function renderEventDetails(id = "evt-uuid-1") {
  return render(
    <MemoryRouter initialEntries={[`/events/${id}`]}>
      <Routes>
        <Route path="/events/:id" element={<EventDetails />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("EventDetails Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getEventById).mockResolvedValue({
      success: true,
      message: "Event retrieved successfully",
      data: futureEvent,
    });
  });

  test("shows loading state then renders event details", async () => {
    renderEventDetails();

    expect(screen.getByText("Loading event details...")).toBeInTheDocument();

    expect(
      await screen.findByRole("heading", { name: "Tech Conference 2027" })
    ).toBeInTheDocument();
    expect(screen.getByText("TECH-01")).toBeInTheDocument();
    expect(screen.getByText("Grand Hall")).toBeInTheDocument();
    expect(screen.getByText("5 of 100 seats available")).toBeInTheDocument();
    expect(screen.getByText("₹500 per ticket")).toBeInTheDocument();
  });

  test("updates calculated total price when quantity changes", async () => {
    const user = userEvent.setup();
    renderEventDetails();

    const quantityInput = await screen.findByLabelText("Number of tickets");
    expect(screen.getByText("Total: ₹500")).toBeInTheDocument();

    await user.clear(quantityInput);
    await user.type(quantityInput, "3");

    expect(screen.getByText("Total: ₹1500")).toBeInTheDocument();
  });

  test("submits booking and displays confirmation and updated seat availability", async () => {
    const user = userEvent.setup();

    jest
      .mocked(getEventById)
      .mockResolvedValueOnce({
        success: true,
        data: futureEvent,
      })
      .mockResolvedValueOnce({
        success: true,
        data: { ...futureEvent, availableSeats: 3 },
      });

    jest.mocked(createBooking).mockResolvedValue({
      success: true,
      message: "Tickets booked successfully",
      data: {
        id: "bk-uuid-1",
        userId: "u1",
        eventId: "evt-uuid-1",
        tickets: 2,
        totalPrice: "1000.00",
        status: "CONFIRMED",
        bookedAt: "2026-12-13T00:00:00.000Z",
      },
    });

    renderEventDetails();

    const quantityInput = await screen.findByLabelText("Number of tickets");
    await user.clear(quantityInput);
    await user.type(quantityInput, "2");
    await user.click(screen.getByRole("button", { name: "Book Tickets" }));

    expect(createBooking).toHaveBeenCalledWith({
      eventId: "evt-uuid-1",
      tickets: 2,
    });

    expect(
      await screen.findByText("Booking confirmed!")
    ).toBeInTheDocument();
    expect(screen.getByText("3 of 100 seats available")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View My Bookings" })
    ).toHaveAttribute("href", "/my-bookings");
  });

  test("displays backend error message when booking fails", async () => {
    const user = userEvent.setup();

    jest.mocked(createBooking).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 400,
        data: { success: false, message: "Not enough seats available" },
      },
    });

    renderEventDetails();

    await screen.findByRole("heading", { name: "Tech Conference 2027" });
    await user.click(screen.getByRole("button", { name: "Book Tickets" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Not enough seats available"
    );
  });

  test("validates quantity against available seats", async () => {
    const user = userEvent.setup();
    renderEventDetails();

    const quantityInput = await screen.findByLabelText("Number of tickets");
    await user.clear(quantityInput);
    await user.type(quantityInput, "6");
    await user.click(screen.getByRole("button", { name: "Book Tickets" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Only 5 seats are available."
    );
    expect(createBooking).not.toHaveBeenCalled();
  });

  test("displays error message when event is not found", async () => {
    jest.mocked(getEventById).mockRejectedValue({
      isAxiosError: true,
      response: { status: 404, data: { message: "Event not found" } },
    });

    renderEventDetails("missing-id");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Event not found"
    );
  });

  test("disables booking for sold out events", async () => {
    jest.mocked(getEventById).mockResolvedValue({
      success: true,
      data: { ...futureEvent, availableSeats: 0 },
    });

    renderEventDetails();

    expect(await screen.findByText("Sold out")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sold Out" })
    ).toBeDisabled();
  });
});
