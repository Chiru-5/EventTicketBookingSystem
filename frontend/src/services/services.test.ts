import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import api, { getApiErrorMessage } from "./api";
import { login, register } from "./auth.service";
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "./event.service";
import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} from "./booking.service";
import {
  getStoredToken,
  getStoredUser,
  setStoredAuth,
  clearStoredAuth,
  isTokenExpired,
} from "./tokenStorage";

function createFakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.signature`;
}

describe("tokenStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("stores, retrieves, and clears token and user", () => {
    const user = {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER" as const,
    };

    setStoredAuth("jwt-token", user);

    expect(getStoredToken()).toBe("jwt-token");
    expect(getStoredUser()).toEqual(user);

    clearStoredAuth();

    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  test("returns null when stored user JSON is corrupted", () => {
    localStorage.setItem("evently_user", "{not-json");
    expect(getStoredUser()).toBeNull();
  });

  test("detects expired and valid JWT tokens", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const pastExp = Math.floor(Date.now() / 1000) - 60;

    expect(isTokenExpired(createFakeJwt({ userId: "u1", exp: futureExp }))).toBe(false);
    expect(isTokenExpired(createFakeJwt({ userId: "u1", exp: pastExp }))).toBe(true);
    expect(isTokenExpired("invalid-token")).toBe(true);
  });
});

describe("api error helper", () => {
  test("extracts backend message from axios-like error", () => {
    const err = {
      isAxiosError: true,
      response: { data: { message: "Email already exists" } },
    };

    expect(getApiErrorMessage(err, "Fallback")).toBe("Email already exists");
  });

  test("returns fallback when error has no response message", () => {
    expect(getApiErrorMessage(new Error("boom"), "Fallback")).toBe("Fallback");
  });
});

describe("auth.service", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  test("register posts credentials to /auth/register", async () => {
    const mockResponse = {
      data: {
        success: true,
        message: "User registered successfully",
        data: {
          id: "u1",
          name: "Alice",
          email: "alice@example.com",
          role: "USER",
        },
      },
    };
    const spy = jest.spyOn(api, "post").mockResolvedValue(mockResponse);

    const result = await register({
      name: "Alice",
      email: "alice@example.com",
      password: "password123",
    });

    expect(spy).toHaveBeenCalledWith("/auth/register", {
      name: "Alice",
      email: "alice@example.com",
      password: "password123",
    });
    expect(result).toEqual(mockResponse.data);
  });

  test("login posts credentials to /auth/login", async () => {
    const mockResponse = {
      data: {
        success: true,
        message: "Login successful",
        data: {
          token: "tok",
          user: {
            id: "u1",
            name: "Alice",
            email: "alice@example.com",
            role: "USER",
          },
        },
      },
    };
    const spy = jest.spyOn(api, "post").mockResolvedValue(mockResponse);

    const result = await login({
      email: "alice@example.com",
      password: "password123",
    });

    expect(spy).toHaveBeenCalledWith("/auth/login", {
      email: "alice@example.com",
      password: "password123",
    });
    expect(result).toEqual(mockResponse.data);
  });
});

describe("event.service", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  test("getEvents passes only non-empty query params", async () => {
    const spy = jest.spyOn(api, "get").mockResolvedValue({
      data: { success: true, message: "Events retrieved", data: [] },
    });

    await getEvents({ search: "Music", category: "All", date: "2026-12-25" });

    expect(spy).toHaveBeenCalledWith("/events", {
      params: { search: "Music", date: "2026-12-25" },
    });
  });

  test("getEventById calls GET /events/:id", async () => {
    const spy = jest.spyOn(api, "get").mockResolvedValue({
      data: { success: true, data: { id: "evt-1" } },
    });

    await getEventById("evt-1");

    expect(spy).toHaveBeenCalledWith("/events/evt-1");
  });

  test("createEvent calls POST /events", async () => {
    const payload = {
      eventCode: "TECH-01",
      name: "Tech Conf",
      venue: "Hall A",
      category: "Technology",
      dateTime: "2027-01-20T10:00:00.000Z",
      ticketPrice: 500,
      totalSeats: 100,
    };
    const spy = jest.spyOn(api, "post").mockResolvedValue({
      data: { success: true, data: payload },
    });

    await createEvent(payload);

    expect(spy).toHaveBeenCalledWith("/events", payload);
  });

  test("updateEvent calls PUT /events/:id", async () => {
    const payload = {
      eventCode: "TECH-01",
      name: "Tech Conf Updated",
      venue: "Hall B",
      category: "Technology",
      dateTime: "2027-01-20T10:00:00.000Z",
      ticketPrice: 600,
      totalSeats: 120,
    };
    const spy = jest.spyOn(api, "put").mockResolvedValue({
      data: { success: true, data: payload },
    });

    await updateEvent("evt-1", payload);

    expect(spy).toHaveBeenCalledWith("/events/evt-1", payload);
  });

  test("deleteEvent calls DELETE /events/:id", async () => {
    const spy = jest.spyOn(api, "delete").mockResolvedValue({
      data: { success: true, message: "Event deleted successfully" },
    });

    await deleteEvent("evt-1");

    expect(spy).toHaveBeenCalledWith("/events/evt-1");
  });
});

describe("booking.service", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  test("createBooking calls POST /bookings", async () => {
    const spy = jest.spyOn(api, "post").mockResolvedValue({
      data: { success: true, data: { id: "bk-1" } },
    });

    await createBooking({ eventId: "evt-1", tickets: 2 });

    expect(spy).toHaveBeenCalledWith("/bookings", {
      eventId: "evt-1",
      tickets: 2,
    });
  });

  test("getMyBookings calls GET /bookings", async () => {
    const spy = jest.spyOn(api, "get").mockResolvedValue({
      data: { success: true, data: [] },
    });

    await getMyBookings();

    expect(spy).toHaveBeenCalledWith("/bookings");
  });

  test("getBookingById calls GET /bookings/:id", async () => {
    const spy = jest.spyOn(api, "get").mockResolvedValue({
      data: { success: true, data: { id: "bk-1" } },
    });

    await getBookingById("bk-1");

    expect(spy).toHaveBeenCalledWith("/bookings/bk-1");
  });

  test("cancelBooking calls PATCH /bookings/:id/cancel", async () => {
    const spy = jest.spyOn(api, "patch").mockResolvedValue({
      data: { success: true, data: { id: "bk-1", status: "CANCELLED" } },
    });

    await cancelBooking("bk-1");

    expect(spy).toHaveBeenCalledWith("/bookings/bk-1/cancel");
  });
});
