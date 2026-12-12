import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import MyBookings from "./MyBookings";
import BookingDetails from "./BookingDetails";
import {
  getMyBookings,
  getBookingById,
  cancelBooking,
} from "../services/booking.service";
import type { BookingWithEvent } from "../types";

jest.mock("../services/booking.service", () => ({
  createBooking: jest.fn(),
  getMyBookings: jest.fn(),
  getBookingById: jest.fn(),
  cancelBooking: jest.fn(),
}));

const futureBooking: BookingWithEvent = {
  id: "bk-1",
  userId: "u1",
  eventId: "evt-1",
  tickets: 2,
  totalPrice: "1000.00",
  status: "CONFIRMED",
  bookedAt: "2026-12-13T00:00:00.000Z",
  event: {
    id: "evt-1",
    eventCode: "TECH-01",
    name: "Tech Conference 2027",
    venue: "Grand Hall",
    category: "Technology",
    dateTime: "2027-06-20T10:00:00.000Z",
    ticketPrice: "500.00",
    totalSeats: 100,
    availableSeats: 98,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
};

const soonBooking: BookingWithEvent = {
  id: "bk-2",
  userId: "u1",
  eventId: "evt-2",
  tickets: 1,
  totalPrice: "300.00",
  status: "CONFIRMED",
  bookedAt: "2026-12-13T00:00:00.000Z",
  event: {
    id: "evt-2",
    eventCode: "MUS-01",
    name: "Tonight Concert",
    venue: "City Arena",
    category: "Music",
    dateTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    ticketPrice: "300.00",
    totalSeats: 50,
    availableSeats: 10,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
};

describe("MyBookings Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getMyBookings).mockResolvedValue({
      success: true,
      data: [futureBooking, soonBooking],
    });
  });

  test("shows loading state then renders booking history", async () => {
    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

    expect(screen.getByText("Loading bookings...")).toBeInTheDocument();

    expect(await screen.findByText("Tech Conference 2027")).toBeInTheDocument();
    expect(screen.getByText("Tonight Concert")).toBeInTheDocument();
    expect(screen.getByText("₹1000")).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: "View Details" })[0]
    ).toHaveAttribute("href", "/my-bookings/bk-1");
  });

  test("cancels an eligible booking after confirmation and refreshes list", async () => {
    const user = userEvent.setup();
    jest.mocked(cancelBooking).mockResolvedValue({
      success: true,
      message: "Booking cancelled successfully",
      data: { ...futureBooking, status: "CANCELLED" },
    });
    jest
      .mocked(getMyBookings)
      .mockResolvedValueOnce({ success: true, data: [futureBooking] })
      .mockResolvedValueOnce({
        success: true,
        data: [{ ...futureBooking, status: "CANCELLED" }],
      });

    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

    await screen.findByText("Tech Conference 2027");
    await user.click(screen.getByRole("button", { name: "Cancel Booking" }));
    await user.click(
      screen.getByRole("button", { name: "Confirm Cancellation" })
    );

    expect(cancelBooking).toHaveBeenCalledWith("bk-1");
    expect(await screen.findByText("CANCELLED")).toBeInTheDocument();
  });

  test("displays backend rejection message when cancellation fails", async () => {
    const user = userEvent.setup();
    jest.mocked(cancelBooking).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 400,
        data: {
          message:
            "Cancellation is only allowed more than 12 hours before the event",
        },
      },
    });
    jest.mocked(getMyBookings).mockResolvedValue({
      success: true,
      data: [soonBooking],
    });

    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

    await screen.findByText("Tonight Concert");
    await user.click(screen.getByRole("button", { name: "Cancel Booking" }));
    await user.click(
      screen.getByRole("button", { name: "Confirm Cancellation" })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Cancellation is only allowed more than 12 hours before the event"
    );
  });

  test("displays empty state when user has no bookings", async () => {
    jest.mocked(getMyBookings).mockResolvedValue({ success: true, data: [] });

    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("You have no bookings yet.")
    ).toBeInTheDocument();
  });
});

describe("BookingDetails Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getBookingById).mockResolvedValue({
      success: true,
      data: futureBooking,
    });
  });

  test("renders booking details", async () => {
    render(
      <MemoryRouter initialEntries={["/my-bookings/bk-1"]}>
        <Routes>
          <Route path="/my-bookings/:id" element={<BookingDetails />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: "Tech Conference 2027" })
    ).toBeInTheDocument();
    expect(screen.getByText("bk-1")).toBeInTheDocument();
    expect(screen.getByText("CONFIRMED")).toBeInTheDocument();
    expect(screen.getByText("₹1000")).toBeInTheDocument();
  });
});
