import { test, expect } from "@playwright/test";
import {
  createTestAdmin,
  cleanupTestData,
  disconnectTestDb,
} from "./dbHelper";

const RUN_ID = `e2e-${Date.now()}`;
const USER_EMAIL = `user-${RUN_ID}@e2e.evently.local`;
const USER_PASSWORD = "TestUserPass123!";
const ADMIN_EMAIL = `admin-${RUN_ID}@e2e.evently.local`;
const ADMIN_PASSWORD = "TestAdminPass123!";
const EVENT_CODE_PRIMARY = `E2E-${RUN_ID.slice(-6)}-A`;
const EVENT_CODE_DELETABLE = `E2E-${RUN_ID.slice(-6)}-B`;
const EVENT_NAME_INITIAL = `Integration Summit ${RUN_ID}`;
const EVENT_NAME_UPDATED = `Integration Summit Updated ${RUN_ID}`;
const EVENT_NAME_DELETABLE = `Deletable Meetup ${RUN_ID}`;

test.describe.serial("Full-Stack Real Integration E2E", () => {
  test.beforeAll(async () => {
    await createTestAdmin({
      name: "Integration Admin",
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
  });

  test.afterAll(async () => {
    await cleanupTestData({
      emails: [USER_EMAIL, ADMIN_EMAIL],
      eventCodes: [EVENT_CODE_PRIMARY, EVENT_CODE_DELETABLE],
    });
    await disconnectTestDb();
  });

  test("1. Registers a normal user and logs in with a real JWT", async ({
    page,
  }) => {
    await page.goto("/register");
    await page.getByLabel("Full name").fill("Integration User");
    await page.getByLabel("Email address").fill(USER_EMAIL);
    await page.getByLabel("Password", { exact: true }).fill(USER_PASSWORD);
    await page.getByLabel("Confirm password").fill(USER_PASSWORD);
    await page.getByRole("button", { name: "Register" }).click();

    await expect(
      page.getByRole("heading", { name: "Welcome back" })
    ).toBeVisible();
    await expect(
      page.getByText("Account created successfully. Please log in.")
    ).toBeVisible();

    await page.getByLabel("Email address").fill(USER_EMAIL);
    await page.getByLabel("Password", { exact: true }).fill(USER_PASSWORD);
    await page.getByRole("button", { name: "Login" }).click();

    await expect(
      page.getByRole("heading", { name: "Discover Events" })
    ).toBeVisible();

    const storedToken = await page.evaluate(() =>
      localStorage.getItem("evently_token")
    );
    expect(storedToken).toBeTruthy();
    expect(storedToken?.split(".")).toHaveLength(3);
  });

  test("2. Admin logs in, creates an event, edits it, and creates a deletable event", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(ADMIN_EMAIL);
    await page.getByLabel("Password", { exact: true }).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Login" }).click();

    await page.getByRole("link", { name: "Admin" }).click();
    await expect(
      page.getByRole("heading", { name: "Admin Dashboard" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Create Event" }).click();
    await page.getByLabel("Event Code").fill(EVENT_CODE_PRIMARY);
    await page.getByLabel("Event Name").fill(EVENT_NAME_INITIAL);
    await page.getByLabel("Venue").fill("Main Auditorium");
    await page.getByLabel("Category").selectOption("Technology");
    await page.getByLabel("Date & Time").fill("2027-10-15T10:00");
    await page.getByLabel("Ticket Price").fill("500");
    await page.getByLabel("Total Seats").fill("10");
    await page.getByRole("button", { name: "Save Event" }).click();

    await expect(page.getByText("Event created successfully.")).toBeVisible();
    await expect(page.getByText(EVENT_NAME_INITIAL)).toBeVisible();

    const row = page.locator("tr", { hasText: EVENT_CODE_PRIMARY });
    await row.getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Event Name").fill(EVENT_NAME_UPDATED);
    await page.getByRole("button", { name: "Save Event" }).click();

    await expect(page.getByText("Event updated successfully.")).toBeVisible();
    await expect(page.getByText(EVENT_NAME_UPDATED)).toBeVisible();

    await page.getByRole("button", { name: "Create Event" }).click();
    await page.getByLabel("Event Code").fill(EVENT_CODE_DELETABLE);
    await page.getByLabel("Event Name").fill(EVENT_NAME_DELETABLE);
    await page.getByLabel("Venue").fill("Side Hall");
    await page.getByLabel("Category").selectOption("Workshop");
    await page.getByLabel("Date & Time").fill("2027-11-20T14:00");
    await page.getByLabel("Ticket Price").fill("250");
    await page.getByLabel("Total Seats").fill("5");
    await page.getByRole("button", { name: "Save Event" }).click();

    await expect(page.getByText("Event created successfully.")).toBeVisible();
    await expect(page.getByText(EVENT_NAME_DELETABLE)).toBeVisible();
  });

  test("3. User searches event, views details, books tickets, checks history, cancels, and verifies restored availability", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(USER_EMAIL);
    await page.getByLabel("Password", { exact: true }).fill(USER_PASSWORD);
    await page.getByRole("button", { name: "Login" }).click();

    await page
      .getByPlaceholder("Search events by name...")
      .fill(EVENT_NAME_UPDATED);
    await expect(page.getByText(EVENT_NAME_UPDATED)).toBeVisible();
    await expect(page.getByText("10 seats available")).toBeVisible();

    await page.getByRole("link", { name: "View Details" }).click();
    await expect(
      page.getByRole("heading", { name: EVENT_NAME_UPDATED })
    ).toBeVisible();
    await expect(page.getByText("10 of 10 seats available")).toBeVisible();

    await page.getByLabel("Number of tickets").fill("2");
    await expect(page.getByText("Total: ₹1000")).toBeVisible();
    await page.getByRole("button", { name: "Book Tickets" }).click();

    await expect(page.getByText("Booking confirmed!")).toBeVisible();
    await expect(page.getByText("8 of 10 seats available")).toBeVisible();

    await page.getByRole("link", { name: "View My Bookings" }).click();
    await expect(
      page.getByRole("heading", { name: "My Bookings" })
    ).toBeVisible();
    await expect(page.getByText(EVENT_NAME_UPDATED)).toBeVisible();
    await expect(page.getByText("CONFIRMED")).toBeVisible();

    await page.getByRole("button", { name: "Cancel Booking" }).click();
    await page.getByRole("button", { name: "Confirm Cancellation" }).click();
    await expect(page.getByText("CANCELLED", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Explore" }).click();
    await page
      .getByPlaceholder("Search events by name...")
      .fill(EVENT_NAME_UPDATED);
    await expect(page.getByText("10 seats available")).toBeVisible();
  });

  test("4. Normal user cannot access admin operations and logout protects routes", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(USER_EMAIL);
    await page.getByLabel("Password", { exact: true }).fill(USER_PASSWORD);
    await page.getByRole("button", { name: "Login" }).click();

    await expect(
      page.getByRole("heading", { name: "Discover Events" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Admin" })).toBeHidden();
    await page.goto("/admin");
    await expect(page.getByText("Access denied")).toBeVisible();

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(
      page.getByRole("heading", { name: "Welcome back" })
    ).toBeVisible();

    await page.goto("/my-bookings");
    await expect(
      page.getByRole("heading", { name: "Welcome back" })
    ).toBeVisible();

    await page.goto("/events");
    await expect(
      page.getByRole("heading", { name: "Welcome back" })
    ).toBeVisible();
  });

  test("5. Admin deletes an event without bookings", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(ADMIN_EMAIL);
    await page.getByLabel("Password", { exact: true }).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Login" }).click();

    await page.getByRole("link", { name: "Admin" }).click();
    const row = page.locator("tr", { hasText: EVENT_CODE_DELETABLE });
    await expect(row).toBeVisible();

    await row.getByRole("button", { name: "Delete" }).click();
    await row.getByRole("button", { name: "Confirm Delete" }).click();

    await expect(page.getByText("Event deleted successfully.")).toBeVisible();
    await expect(row).toBeHidden();
  });
});
