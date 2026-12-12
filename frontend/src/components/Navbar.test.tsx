import { describe, test, expect } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Navbar from "./Navbar";

describe("Navbar", () => {
    test("displays the application logo", () => {
        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        );

        expect(
            screen.getByText("Evently")
        ).toBeInTheDocument();
    });

    test("displays the Explore navigation link", () => {
        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        );

        const exploreLink = screen.getByRole("link", {
            name: "Explore",
        });

        expect(exploreLink).toHaveAttribute("href", "/events");
    });

    test("displays the My Bookings navigation link", () => {
        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        );

        const bookingsLink = screen.getByRole("link", {
            name: "My Bookings",
        });

        expect(bookingsLink).toHaveAttribute("href", "/my-bookings");
    });

    test("displays the Login navigation link", () => {
        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        );

        const loginLink = screen.getByRole("link", {
            name: "Login",
        });

        expect(loginLink).toHaveAttribute("href", "/login");
    });

    test("displays the Register navigation link", () => {
        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        );

        const registerLink = screen.getByRole("link", {
            name: "Register",
        });

        expect(registerLink).toHaveAttribute("href", "/register");
    });

    test("uses React Router links for client-side navigation", async () => {
        const user = userEvent.setup();

        render(
            <MemoryRouter initialEntries={["/events"]}>
                <Navbar />
                <Routes>
                    <Route path="/events" element={<div>Events Route</div>} />
                    <Route path="/login" element={<div>Login Route</div>} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByText("Events Route")).toBeInTheDocument();

        const loginLink = screen.getByRole("link", {
            name: "Login",
        });

        await user.click(loginLink);

        expect(screen.getByText("Login Route")).toBeInTheDocument();
        expect(screen.queryByText("Events Route")).not.toBeInTheDocument();
    });
});