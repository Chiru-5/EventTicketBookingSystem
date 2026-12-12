import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Login from "./Login";
import { AuthProvider } from "../context/AuthContext";
import { login } from "../services/auth.service";
import { getStoredToken } from "../services/tokenStorage";

jest.mock("../services/auth.service", () => ({
  login: jest.fn(),
  register: jest.fn(),
}));

function makeValidJwt(): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(
    JSON.stringify({
      userId: "test-user-id",
      role: "USER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  );
  return `${header}.${payload}.sig`;
}

function renderLogin(initialEntry: string | { pathname: string; state?: Record<string, unknown> } = "/login") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/events" element={<h1>Events Destination</h1>} />
          <Route path="/my-bookings" element={<h1>Bookings Destination</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("Login Page", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test("displays the login page heading", () => {
    renderLogin();

    expect(
      screen.getByRole("heading", { name: "Welcome back" })
    ).toBeInTheDocument();
  });

  test("displays email and password fields", () => {
    renderLogin();

    expect(
      screen.getByRole("textbox", { name: "Email address" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "type",
      "password"
    );
  });

  test("displays the login button", () => {
    renderLogin();

    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  });

  test("allows users to enter email and password", async () => {
    const user = userEvent.setup();

    renderLogin();

    const emailInput = screen.getByRole("textbox", {
      name: "Email address",
    });

    const passwordInput = screen.getByLabelText("Password");

    await user.type(emailInput, "chandan@example.com");
    await user.type(passwordInput, "password123");

    expect(emailInput).toHaveValue("chandan@example.com");
    expect(passwordInput).toHaveValue("password123");
  });

  test("requires email and password before submission", () => {
    renderLogin();

    const emailInput = screen.getByRole("textbox", {
      name: "Email address",
    });

    const passwordInput = screen.getByLabelText("Password");

    expect(emailInput).toBeRequired();
    expect(passwordInput).toBeRequired();
  });

  test("submits email and password to the authentication service", async () => {
    const user = userEvent.setup();
    const token = makeValidJwt();

    jest.mocked(login).mockResolvedValue({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: "test-user-id",
          name: "Test User",
          email: "chandan@example.com",
          role: "USER",
        },
      },
    });

    renderLogin();

    await user.type(
      screen.getByRole("textbox", { name: "Email address" }),
      "chandan@example.com"
    );

    await user.type(screen.getByLabelText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(login).toHaveBeenCalledWith({
      email: "chandan@example.com",
      password: "password123",
    });
    expect(await screen.findByText("Events Destination")).toBeInTheDocument();
    expect(getStoredToken()).toBe(token);
  });

  test("redirects to intended destination after login", async () => {
    const user = userEvent.setup();

    jest.mocked(login).mockResolvedValue({
      success: true,
      message: "Login successful",
      data: {
        token: makeValidJwt(),
        user: {
          id: "test-user-id",
          name: "Test User",
          email: "chandan@example.com",
          role: "USER",
        },
      },
    });

    renderLogin({
      pathname: "/login",
      state: { from: { pathname: "/my-bookings" } },
    });

    await user.type(
      screen.getByRole("textbox", { name: "Email address" }),
      "chandan@example.com"
    );
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText("Bookings Destination")).toBeInTheDocument();
  });

  test("displays confirmation message passed via router state", () => {
    renderLogin({
      pathname: "/login",
      state: { message: "Account created successfully. Please log in." },
    });

    expect(
      screen.getByText("Account created successfully. Please log in.")
    ).toBeInTheDocument();
  });

  test("displays an error when login fails", async () => {
    const user = userEvent.setup();

    jest.mocked(login).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
        data: { success: false, message: "Invalid email or password" },
      },
    });

    renderLogin();

    await user.type(
      screen.getByRole("textbox", { name: "Email address" }),
      "wrong@example.com"
    );

    await user.type(screen.getByLabelText("Password"), "wrongpassword");

    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password"
    );
  });

  test("disables the login button while the request is running", async () => {
    const user = userEvent.setup();

    jest.mocked(login).mockImplementation(() => new Promise(() => {}));

    renderLogin();

    await user.type(
      screen.getByRole("textbox", { name: "Email address" }),
      "chandan@example.com"
    );

    await user.type(screen.getByLabelText("Password"), "password123");

    await user.click(screen.getByRole("button", { name: "Login" }));

    const loadingButton = screen.getByRole("button", {
      name: "Logging in...",
    });

    expect(loadingButton).toBeDisabled();
  });
});
