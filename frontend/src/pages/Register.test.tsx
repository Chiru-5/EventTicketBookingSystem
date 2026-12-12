import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Register from "./Register";
import { register } from "../services/auth.service";

jest.mock("../services/auth.service", () => ({
  register: jest.fn(),
  login: jest.fn(),
}));

function LoginProbe() {
  const location = useLocation();
  const state = location.state as { message?: string } | null;
  return (
    <div>
      <h1>Welcome back</h1>
      {state?.message && <p>{state.message}</p>}
    </div>
  );
}

describe("Register Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders all registration form fields and submit button", () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Create an account" })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Register" })
    ).toBeInTheDocument();
  });

  test("validates name length, password length, and password confirmation", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText("Full name"), "A");
    await user.type(screen.getByLabelText("Email address"), "a@example.com");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.type(screen.getByLabelText("Confirm password"), "mismatch");
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Name must be at least 2 characters"
    );
    expect(register).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Full name"));
    await user.type(screen.getByLabelText("Full name"), "Alice");
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Password must be at least 8 characters"
    );
    expect(register).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Passwords do not match"
    );
    expect(register).not.toHaveBeenCalled();
  });

  test("registers successfully and redirects to /login with confirmation message", async () => {
    const user = userEvent.setup();

    jest.mocked(register).mockResolvedValue({
      success: true,
      message: "User registered successfully",
      data: {
        id: "u1",
        name: "Alice",
        email: "alice@example.com",
        role: "USER",
      },
    });

    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<LoginProbe />} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText("Full name"), "Alice");
    await user.type(screen.getByLabelText("Email address"), "alice@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.type(screen.getByLabelText("Confirm password"), "password123");
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(register).toHaveBeenCalledWith({
      name: "Alice",
      email: "alice@example.com",
      password: "password123",
    });

    expect(
      await screen.findByRole("heading", { name: "Welcome back" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Account created successfully. Please log in.")
    ).toBeInTheDocument();
  });

  test("displays backend error message when email already exists", async () => {
    const user = userEvent.setup();

    jest.mocked(register).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 409,
        data: { success: false, message: "Email already exists" },
      },
    });

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText("Full name"), "Alice");
    await user.type(screen.getByLabelText("Email address"), "alice@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.type(screen.getByLabelText("Confirm password"), "password123");
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email already exists"
    );
  });

  test("disables submit button while registering", async () => {
    const user = userEvent.setup();

    jest.mocked(register).mockImplementation(() => new Promise(() => {}));

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText("Full name"), "Alice");
    await user.type(screen.getByLabelText("Email address"), "alice@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.type(screen.getByLabelText("Confirm password"), "password123");
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(
      screen.getByRole("button", { name: "Creating account..." })
    ).toBeDisabled();
  });
});
