import { describe, test, expect } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import Navbar from "./Navbar";

describe("Navbar", () => {
    test("displays the application logo", () => {
        render(<Navbar />);

        expect(
            screen.getByText("Evently")
        ).toBeInTheDocument();
    });

    test("displays the Explore navigation link", () => {
        render(<Navbar />);

        const exploreLink = screen.getByRole("link", {
            name: "Explore",
        });

        expect(exploreLink).toHaveAttribute("href", "/events");
    });

    test("displays the My Bookings navigation link", () => {
        render(<Navbar />);

        const bookingsLink = screen.getByRole("link", {
            name: "My Bookings",
        });

        expect(bookingsLink).toHaveAttribute("href", "/my-bookings");
    });

    test("displays the Login navigation link", () => {
        render(<Navbar />);

        const loginLink = screen.getByRole("link", {
            name: "Login",
        });

        expect(loginLink).toHaveAttribute("href", "/login");
    });

    test("displays the Register navigation link", () => {
        render(<Navbar />);

        const registerLink = screen.getByRole("link", {
            name: "Register",
        });

        expect(registerLink).toHaveAttribute("href", "/register");
    });

    test("uses React Router links for navigation", () => {
        render(<Navbar />);

        const exploreLink = screen.getByRole("link", {
            name: "Explore",
        });

        expect(exploreLink).toHaveAttribute("href", "/events");
    });
});