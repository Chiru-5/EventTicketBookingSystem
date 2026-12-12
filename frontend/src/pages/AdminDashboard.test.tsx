import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import AdminDashboard from "./AdminDashboard";
import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../services/event.service";
import type { EventItem } from "../types";

jest.mock("../services/event.service", () => ({
  getEvents: jest.fn(),
  getEventById: jest.fn(),
  createEvent: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
}));

const sampleEvent: EventItem = {
  id: "evt-1",
  eventCode: "TECH-01",
  name: "Tech Conference 2027",
  venue: "Grand Hall",
  category: "Technology",
  dateTime: "2027-06-20T10:00:00.000Z",
  ticketPrice: "500.00",
  totalSeats: 100,
  availableSeats: 80,
  createdAt: "2026-12-01T00:00:00.000Z",
};

describe("AdminDashboard Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getEvents).mockResolvedValue({
      success: true,
      data: [sampleEvent],
    });
  });

  test("lists events with seats booked and management actions", async () => {
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Admin Dashboard" })
    ).toBeInTheDocument();
    expect(await screen.findByText("Tech Conference 2027")).toBeInTheDocument();
    expect(screen.getByText("TECH-01")).toBeInTheDocument();
    expect(screen.getByText("80 / 100")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  test("creates a new event and refreshes list", async () => {
    const user = userEvent.setup();
    jest.mocked(createEvent).mockResolvedValue({
      success: true,
      message: "Event created successfully",
      data: { ...sampleEvent, id: "evt-2", eventCode: "MUS-02", name: "Jazz Night" },
    });

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    await screen.findByText("Tech Conference 2027");
    await user.click(screen.getByRole("button", { name: "Create Event" }));

    await user.type(screen.getByLabelText("Event Code"), "MUS-02");
    await user.type(screen.getByLabelText("Event Name"), "Jazz Night");
    await user.type(screen.getByLabelText("Venue"), "Blue Note");
    await user.selectOptions(screen.getByLabelText("Category"), "Music");
    await user.type(screen.getByLabelText("Date & Time"), "2027-08-15T18:00");
    await user.clear(screen.getByLabelText("Ticket Price"));
    await user.type(screen.getByLabelText("Ticket Price"), "450");
    await user.clear(screen.getByLabelText("Total Seats"));
    await user.type(screen.getByLabelText("Total Seats"), "60");
    await user.click(screen.getByRole("button", { name: "Save Event" }));

    await waitFor(() => {
      expect(createEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          eventCode: "MUS-02",
          name: "Jazz Night",
          venue: "Blue Note",
          category: "Music",
          ticketPrice: 450,
          totalSeats: 60,
        })
      );
    });
    expect(
      await screen.findByText("Event created successfully.")
    ).toBeInTheDocument();
  });

  test("edits an existing event", async () => {
    const user = userEvent.setup();
    jest.mocked(updateEvent).mockResolvedValue({
      success: true,
      message: "Event updated successfully",
      data: { ...sampleEvent, name: "Tech Conference Updated" },
    });

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    await screen.findByText("Tech Conference 2027");
    await user.click(screen.getByRole("button", { name: "Edit" }));

    const nameInput = screen.getByLabelText("Event Name");
    expect(nameInput).toHaveValue("Tech Conference 2027");
    await user.clear(nameInput);
    await user.type(nameInput, "Tech Conference Updated");
    await user.click(screen.getByRole("button", { name: "Save Event" }));

    await waitFor(() => {
      expect(updateEvent).toHaveBeenCalledWith(
        "evt-1",
        expect.objectContaining({ name: "Tech Conference Updated" })
      );
    });
    expect(
      await screen.findByText("Event updated successfully.")
    ).toBeInTheDocument();
  });

  test("deletes an event after confirmation", async () => {
    const user = userEvent.setup();
    jest.mocked(deleteEvent).mockResolvedValue({
      success: true,
      message: "Event deleted successfully",
      data: undefined,
    });

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    await screen.findByText("Tech Conference 2027");
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Confirm Delete" }));

    expect(deleteEvent).toHaveBeenCalledWith("evt-1");
    expect(
      await screen.findByText("Event deleted successfully.")
    ).toBeInTheDocument();
  });

  test("displays backend error when deleting an event with bookings", async () => {
    const user = userEvent.setup();
    jest.mocked(deleteEvent).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 409,
        data: { message: "Cannot delete event because bookings exist" },
      },
    });

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    await screen.findByText("Tech Conference 2027");
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Confirm Delete" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Cannot delete event because bookings exist"
    );
  });
});
