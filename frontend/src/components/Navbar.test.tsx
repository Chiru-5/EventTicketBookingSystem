import { describe, test, expect, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Navbar from "./Navbar";
import { AuthProvider } from "../context/AuthContext";
import { setStoredAuth, getStoredToken } from "../services/tokenStorage";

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

function renderNavbar(initialPath = "/events") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/events" element={<div>Events Route</div>} />
          <Route path="/login" element={<div>Login Route</div>} />
          <Route path="/admin" element={<div>Admin Route</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("Navbar", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("displays the application logo", () => {
    renderNavbar();
    expect(screen.getByText("Evently")).toBeInTheDocument();
  });

  test("displays Explore, My Bookings, Login, and Register links when logged out", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: "Explore" })).toHaveAttribute(
      "href",
      "/events"
    );
    expect(screen.getByRole("link", { name: "My Bookings" })).toHaveAttribute(
      "href",
      "/my-bookings"
    );
    expect(screen.getByRole("link", { name: "Login" })).toHaveAttribute(
      "href",
      "/login"
    );
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
      "href",
      "/register"
    );
    expect(
      screen.queryByRole("button", { name: "Logout" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Admin" })
    ).not.toBeInTheDocument();
  });

  test("uses React Router links for client-side navigation", async () => {
    const user = userEvent.setup();
    renderNavbar("/events");

    expect(screen.getByText("Events Route")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Login" }));

    expect(screen.getByText("Login Route")).toBeInTheDocument();
    expect(screen.queryByText("Events Route")).not.toBeInTheDocument();
  });

  test("shows user name and Logout button for authenticated USER and hides Admin link", () => {
    setStoredAuth(makeJwt("USER"), {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    renderNavbar();

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Login" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Register" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Admin" })
    ).not.toBeInTheDocument();
  });

  test("shows Admin link for authenticated ADMIN user", () => {
    setStoredAuth(makeJwt("ADMIN"), {
      id: "a1",
      name: "Admin Bob",
      email: "admin@example.com",
      role: "ADMIN",
    });

    renderNavbar();

    expect(screen.getByText("Admin Bob")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Admin" })).toHaveAttribute(
      "href",
      "/admin"
    );
  });

  test("logs out and navigates to /login when clicking Logout", async () => {
    const user = userEvent.setup();
    setStoredAuth(makeJwt("USER"), {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    renderNavbar("/events");

    await user.click(screen.getByRole("button", { name: "Logout" }));

    expect(getStoredToken()).toBeNull();
    expect(screen.getByText("Login Route")).toBeInTheDocument();
  });
});
