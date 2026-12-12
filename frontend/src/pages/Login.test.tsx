
import { describe, test, expect, jest } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Login from "./Login";
import { login } from "../services/auth.service";

jest.mock("../services/auth.service", () => ({
    login: jest.fn(),
}));

describe("Login Page", () => {
    test("displays the login page heading", () => {
        render(<Login />);

        expect(
            screen.getByRole("heading", { name: "Welcome back" })
        ).toBeInTheDocument();
    });

    test("displays email and password fields", () => {
        render(<Login />);

        expect(
            screen.getByRole("textbox", { name: "Email address" })
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText("Password")
        ).toHaveAttribute("type", "password");
    });

    test("displays the login button", () => {
        render(<Login />);

        expect(
            screen.getByRole("button", { name: "Login" })
        ).toBeInTheDocument();
    });

    test("allows users to enter email and password", async () => {
        const user = userEvent.setup();

        render(<Login />);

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
        render(<Login />);

        const emailInput = screen.getByRole("textbox", {
            name: "Email address",
        });

        const passwordInput = screen.getByLabelText("Password");

        expect(emailInput).toBeRequired();
        expect(passwordInput).toBeRequired();
    });

    test("submits email and password to the authentication service", async () => {
        const user = userEvent.setup();

        jest.mocked(login).mockResolvedValue({
            success: true,
            message: "Login successful",
            data: {
                token: "test-jwt-token",
                user: {
                    id: "test-user-id",
                    name: "Test User",
                    email: "chandan@example.com",
                    role: "USER",
                },
            },
        });

        render(<Login />);

        await user.type(
            screen.getByRole("textbox", { name: "Email address" }),
            "chandan@example.com"
        );

        await user.type(
            screen.getByLabelText("Password"),
            "password123"
        );

        await user.click(screen.getByRole("button", { name: "Login" }));

        expect(login).toHaveBeenCalledWith({
            email: "chandan@example.com",
            password: "password123",
        });
    });

    test("displays an error when login fails", async () => {
        const user = userEvent.setup();

        jest.mocked(login).mockRejectedValue(new Error("Invalid credentials"));

        render(<Login />);

        await user.type(
            screen.getByRole("textbox", { name: "Email address" }),
            "wrong@example.com"
        );

        await user.type(
            screen.getByLabelText("Password"),
            "wrongpassword"
        );

        await user.click(screen.getByRole("button", { name: "Login" }));

        expect(
            await screen.findByRole("alert")
        ).toHaveTextContent("Invalid email or password. Please try again.");
    });

    test("disables the login button while the request is running", async () => {
        const user = userEvent.setup();

        // Keep the login request pending.
        jest.mocked(login).mockImplementation(
            () => new Promise(() => { })
        );

        render(<Login />);

        await user.type(
            screen.getByRole("textbox", { name: "Email address" }),
            "chandan@example.com"
        );

        await user.type(
            screen.getByLabelText("Password"),
            "password123"
        );

        await user.click(screen.getByRole("button", { name: "Login" }));

        const loadingButton = screen.getByRole("button", {
            name: "Logging in...",
        });

        expect(loadingButton).toBeDisabled();
    });
});
