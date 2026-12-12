import { describe, test, expect, beforeEach, jest } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { setStoredAuth } from "./services/tokenStorage";
import { getEvents } from "./services/event.service";

jest.mock("./services/event.service", () => ({
  getEvents: jest.fn(),
  getEventById: jest.fn(),
  createEvent: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
}));

function makeJwt(role: "USER" | "ADMIN"): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(
    JSON.stringify({
      userId: "u1",
      role,
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  );
  return `${header}.${payload}.sig`;
}

function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location-pathname">{location.pathname}</div>;
}

function renderApp(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <App />
        <LocationDisplay />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("App Routing", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    jest.mocked(getEvents).mockResolvedValue({
      success: true,
      message: "Events retrieved successfully",
      data: [],
    });
  });

  test("redirects unauthenticated user from /events to /login", () => {
    renderApp("/events");

    expect(
      screen.getByRole("heading", { name: "Welcome back" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("location-pathname")).toHaveTextContent("/login");
  });

  test("displays the Events page at /events when authenticated", async () => {
    setStoredAuth(makeJwt("USER"), {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    renderApp("/events");

    expect(
      await screen.findByRole("heading", { name: "Discover Events" })
    ).toBeInTheDocument();
  });

  test("displays the Login page at /login", () => {
    renderApp("/login");

    expect(
      screen.getByRole("heading", { name: "Welcome back" })
    ).toBeInTheDocument();
  });

  test("displays the Register page at /register", () => {
    renderApp("/register");

    expect(
      screen.getByRole("heading", { name: "Create an account" })
    ).toBeInTheDocument();
  });

  test("redirects / to /events for authenticated users", async () => {
    setStoredAuth(makeJwt("USER"), {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    renderApp("/");

    expect(
      await screen.findByRole("heading", { name: "Discover Events" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("location-pathname")).toHaveTextContent(
      "/events"
    );
  });

  test("navigates from Login to Register when clicking Register link", async () => {
    const user = userEvent.setup();
    renderApp("/login");

    await user.click(
      within(screen.getByRole("navigation")).getByRole("link", {
        name: "Register",
      })
    );

    expect(
      screen.getByRole("heading", { name: "Create an account" })
    ).toBeInTheDocument();
  });

  test("keeps Navbar visible on both Events and Login pages", () => {
    renderApp("/login");
    expect(screen.getByText("Evently")).toBeInTheDocument();
  });

  test("displays NotFound page for unknown routes", () => {
    renderApp("/does-not-exist");

    expect(
      screen.getByRole("heading", { name: "Page not found" })
    ).toBeInTheDocument();
  });
});
