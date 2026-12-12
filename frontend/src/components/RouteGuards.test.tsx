import { describe, test, expect, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import NotFound from "../pages/NotFound";
import { setStoredAuth } from "../services/tokenStorage";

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

function LoginLocationProbe() {
  const location = useLocation();
  const state = location.state as { from?: { pathname?: string } } | null;
  return (
    <div>
      <h1>Login Page</h1>
      <div data-testid="from-path">{state?.from?.pathname ?? "none"}</div>
    </div>
  );
}

describe("Route Guards and NotFound", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("ProtectedRoute redirects unauthenticated users to /login and preserves destination", () => {
    render(
      <MemoryRouter initialEntries={["/my-bookings"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginLocationProbe />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/my-bookings" element={<h1>Secret Bookings</h1>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Login Page" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("from-path")).toHaveTextContent("/my-bookings");
  });

  test("ProtectedRoute renders child route for authenticated users", () => {
    setStoredAuth(makeJwt("USER"), {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    render(
      <MemoryRouter initialEntries={["/my-bookings"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginLocationProbe />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/my-bookings" element={<h1>Secret Bookings</h1>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Secret Bookings" })
    ).toBeInTheDocument();
  });

  test("AdminRoute blocks normal USER with access denied message", () => {
    setStoredAuth(makeJwt("USER"), {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginLocationProbe />} />
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<h1>Admin Area</h1>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Access denied")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Admin Area" })
    ).not.toBeInTheDocument();
  });

  test("AdminRoute allows ADMIN users", () => {
    setStoredAuth(makeJwt("ADMIN"), {
      id: "a1",
      name: "Admin Bob",
      email: "admin@example.com",
      role: "ADMIN",
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginLocationProbe />} />
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<h1>Admin Area</h1>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Admin Area" })
    ).toBeInTheDocument();
  });

  test("NotFound displays helpful message and link back to events", () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Page not found" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Events" })
    ).toHaveAttribute("href", "/events");
  });
});
