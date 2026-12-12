import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

function makeJwt(role: "USER" | "ADMIN", userId: string): string {
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" })
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      userId,
      role,
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString("base64url");
  return `${header}.${payload}.test-signature`;
}

interface MockEvent {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  totalSeats: number;
  availableSeats: number;
  createdAt: string;
}

interface MockBooking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: string;
  status: "CONFIRMED" | "CANCELLED";
  bookedAt: string;
  event: MockEvent;
}

async function setupMockApi(page: Page) {
  const events: MockEvent[] = [
    {
      id: "evt-1",
      eventCode: "TECH-01",
      name: "Tech Conference 2027",
      venue: "Grand Hall",
      category: "Technology",
      dateTime: "2027-06-20T10:00:00.000Z",
      ticketPrice: "500.00",
      totalSeats: 100,
      availableSeats: 20,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
    {
      id: "evt-2",
      eventCode: "MUS-01",
      name: "Summer Music Festival",
      venue: "City Arena",
      category: "Music",
      dateTime: "2027-07-15T18:00:00.000Z",
      ticketPrice: "800.00",
      totalSeats: 200,
      availableSeats: 150,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  ];
  const bookings: MockBooking[] = [];
  let nextEventNum = 3;
  let nextBookingNum = 1;

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api/, "");
    const method = request.method();

    if (path === "/auth/register" && method === "POST") {
      const body = request.postDataJSON() as { name: string; email: string };
      return route.fulfill({
        status: 201,
        json: {
          success: true,
          message: "User registered successfully",
          data: {
            id: "user-1",
            name: body.name,
            email: body.email,
            role: "USER",
          },
        },
      });
    }

    if (path === "/auth/login" && method === "POST") {
      const body = request.postDataJSON() as { email: string };
      const isAdmin = body.email.startsWith("admin@");
      return route.fulfill({
        status: 200,
        json: {
          success: true,
          message: "Login successful",
          data: {
            token: makeJwt(isAdmin ? "ADMIN" : "USER", isAdmin ? "admin-1" : "user-1"),
            user: {
              id: isAdmin ? "admin-1" : "user-1",
              name: isAdmin ? "Admin User" : "Alice Tester",
              email: body.email,
              role: isAdmin ? "ADMIN" : "USER",
            },
          },
        },
      });
    }

    if (path === "/events" && method === "GET") {
      const search = (url.searchParams.get("search") || "").toLowerCase();
      const category = url.searchParams.get("category") || "";
      const date = url.searchParams.get("date") || "";

      const filtered = events.filter((e) => {
        const matchSearch = !search || e.name.toLowerCase().includes(search);
        const matchCat = !category || e.category.toLowerCase() === category.toLowerCase();
        const matchDate = !date || e.dateTime.startsWith(date);
        return matchSearch && matchCat && matchDate;
      });

      return route.fulfill({
        status: 200,
        json: {
          success: true,
          message: "Events retrieved successfully",
          data: filtered,
        },
      });
    }

    if (path === "/events" && method === "POST") {
      const body = request.postDataJSON() as Omit<
        MockEvent,
        "id" | "availableSeats" | "createdAt" | "ticketPrice"
      > & { ticketPrice: number };
      const created: MockEvent = {
        ...body,
        id: `evt-${nextEventNum++}`,
        ticketPrice: String(body.ticketPrice),
        availableSeats: body.totalSeats,
        createdAt: new Date().toISOString(),
      };
      events.push(created);
      return route.fulfill({
        status: 201,
        json: {
          success: true,
          message: "Event created successfully",
          data: created,
        },
      });
    }

    const eventMatch = path.match(/^\/events\/([^/]+)$/);
    if (eventMatch) {
      const idx = events.findIndex((e) => e.id === eventMatch[1]);
      if (idx === -1) {
        return route.fulfill({
          status: 404,
          json: { success: false, message: "Event not found" },
        });
      }
      if (method === "GET") {
        return route.fulfill({
          status: 200,
          json: {
            success: true,
            message: "Event retrieved successfully",
            data: events[idx],
          },
        });
      }
      if (method === "PUT") {
        const body = request.postDataJSON() as Omit<
          MockEvent,
          "id" | "availableSeats" | "createdAt" | "ticketPrice"
        > & { ticketPrice: number };
        const existing = events[idx];
        const booked = existing.totalSeats - existing.availableSeats;
        const updated: MockEvent = {
          ...existing,
          ...body,
          ticketPrice: String(body.ticketPrice),
          availableSeats: body.totalSeats - booked,
        };
        events[idx] = updated;
        return route.fulfill({
          status: 200,
          json: {
            success: true,
            message: "Event updated successfully",
            data: updated,
          },
        });
      }
      if (method === "DELETE") {
        events.splice(idx, 1);
        return route.fulfill({
          status: 200,
          json: { success: true, message: "Event deleted successfully" },
        });
      }
    }

    if (path === "/bookings" && method === "POST") {
      const body = request.postDataJSON() as { eventId: string; tickets: number };
      const event = events.find((e) => e.id === body.eventId);
      if (!event) {
        return route.fulfill({
          status: 404,
          json: { success: false, message: "Event not found" },
        });
      }
      event.availableSeats -= body.tickets;
      const booking: MockBooking = {
        id: `bk-${nextBookingNum++}`,
        userId: "user-1",
        eventId: event.id,
        tickets: body.tickets,
        totalPrice: String(Number(event.ticketPrice) * body.tickets),
        status: "CONFIRMED",
        bookedAt: new Date().toISOString(),
        event: { ...event },
      };
      bookings.push(booking);
      return route.fulfill({
        status: 201,
        json: {
          success: true,
          message: "Tickets booked successfully",
          data: {
            id: booking.id,
            userId: booking.userId,
            eventId: booking.eventId,
            tickets: booking.tickets,
            totalPrice: booking.totalPrice,
            status: booking.status,
            bookedAt: booking.bookedAt,
          },
        },
      });
    }

    if (path === "/bookings" && method === "GET") {
      return route.fulfill({
        status: 200,
        json: { success: true, data: bookings },
      });
    }

    const cancelMatch = path.match(/^\/bookings\/([^/]+)\/cancel$/);
    if (cancelMatch && method === "PATCH") {
      const booking = bookings.find((b) => b.id === cancelMatch[1]);
      if (!booking) {
        return route.fulfill({
          status: 404,
          json: { success: false, message: "Booking not found" },
        });
      }
      booking.status = "CANCELLED";
      const event = events.find((e) => e.id === booking.eventId);
      if (event) event.availableSeats += booking.tickets;
      return route.fulfill({
        status: 200,
        json: {
          success: true,
          message: "Booking cancelled successfully",
          data: booking,
        },
      });
    }

    return route.fulfill({
      status: 404,
      json: { success: false, message: `Unhandled mock route: ${method} ${path}` },
    });
  });
}

test.describe("Evently E2E Journeys", () => {
  test("1. User registers, logs in, and browses events", async ({ page }) => {
    await setupMockApi(page);

    await page.goto("/register");
    await page.getByLabel("Full name").fill("Alice Tester");
    await page.getByLabel("Email address").fill("alice@example.com");
    await page.getByLabel("Password", { exact: true }).fill("password123");
    await page.getByLabel("Confirm password").fill("password123");
    await page.getByRole("button", { name: "Register" }).click();

    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    await expect(
      page.getByText("Account created successfully. Please log in.")
    ).toBeVisible();

    await page.getByLabel("Email address").fill("alice@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page.getByRole("heading", { name: "Discover Events" })).toBeVisible();
    await expect(page.getByText("Tech Conference 2027")).toBeVisible();
    await expect(page.getByText("Summer Music Festival")).toBeVisible();
  });

  test("2 & 3 & 4. User searches event, views details, books tickets, views history, and cancels", async ({
    page,
  }) => {
    await setupMockApi(page);

    await page.goto("/login");
    await page.getByLabel("Email address").fill("alice@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Login" }).click();

    await page.getByPlaceholder("Search events by name...").fill("Music");
    await expect(page.getByText("Summer Music Festival")).toBeVisible();
    await expect(page.getByText("Tech Conference 2027")).toBeHidden();

    await page.getByRole("link", { name: "View Details" }).click();
    await expect(
      page.getByRole("heading", { name: "Summer Music Festival" })
    ).toBeVisible();

    await page.getByLabel("Number of tickets").fill("2");
    await expect(page.getByText("Total: ₹1600")).toBeVisible();
    await page.getByRole("button", { name: "Book Tickets" }).click();

    await expect(page.getByText("Booking confirmed!")).toBeVisible();
    await expect(page.getByText("148 of 200 seats available")).toBeVisible();

    await page.getByRole("link", { name: "View My Bookings" }).click();
    await expect(page.getByRole("heading", { name: "My Bookings" })).toBeVisible();
    await expect(page.getByText("CONFIRMED")).toBeVisible();

    await page.getByRole("button", { name: "Cancel Booking" }).click();
    await page.getByRole("button", { name: "Confirm Cancellation" }).click();
    await expect(page.getByText("CANCELLED")).toBeVisible();
  });

  test("5. User logs out and cannot access protected pages", async ({ page }) => {
    await setupMockApi(page);

    await page.goto("/login");
    await page.getByLabel("Email address").fill("alice@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page.getByRole("heading", { name: "Discover Events" })).toBeVisible();
    await page.getByRole("button", { name: "Logout" }).click();

    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

    await page.goto("/my-bookings");
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  });

  test("6 & 7. Administrator logs in, creates, edits, and deletes an event", async ({
    page,
  }) => {
    await setupMockApi(page);

    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.com");
    await page.getByLabel("Password").fill("adminpass");
    await page.getByRole("button", { name: "Login" }).click();

    await page.getByRole("link", { name: "Admin" }).click();
    await expect(page.getByRole("heading", { name: "Admin Dashboard" })).toBeVisible();

    await page.getByRole("button", { name: "Create Event" }).click();
    await page.getByLabel("Event Code").fill("WS-01");
    await page.getByLabel("Event Name").fill("React Workshop");
    await page.getByLabel("Venue").fill("Room 101");
    await page.getByLabel("Category").selectOption("Workshop");
    await page.getByLabel("Date & Time").fill("2027-09-10T14:00");
    await page.getByLabel("Ticket Price").fill("350");
    await page.getByLabel("Total Seats").fill("30");
    await page.getByRole("button", { name: "Save Event" }).click();

    await expect(page.getByText("Event created successfully.")).toBeVisible();
    await expect(page.getByText("React Workshop")).toBeVisible();

    const row = page.locator("tr", { hasText: "React Workshop" });
    await row.getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Event Name").fill("React Workshop Pro");
    await page.getByRole("button", { name: "Save Event" }).click();

    await expect(page.getByText("Event updated successfully.")).toBeVisible();
    await expect(page.getByText("React Workshop Pro")).toBeVisible();

    const updatedRow = page.locator("tr", { hasText: "React Workshop Pro" });
    await updatedRow.getByRole("button", { name: "Delete" }).click();
    await updatedRow.getByRole("button", { name: "Confirm Delete" }).click();

    await expect(page.getByText("Event deleted successfully.")).toBeVisible();
    await expect(page.getByText("React Workshop Pro")).toBeHidden();
  });

  test("8. Normal user cannot access administrator functionality", async ({
    page,
  }) => {
    await setupMockApi(page);

    await page.goto("/login");
    await page.getByLabel("Email address").fill("alice@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page.getByRole("link", { name: "Admin" })).toBeHidden();

    await page.goto("/admin");
    await expect(page.getByText("Access denied")).toBeVisible();
  });
});
