import { describe, test, expect } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import App from "./App";

function LocationDisplay() {
    const location = useLocation();
    return <div data-testid="location-pathname">{location.pathname}</div>;
}

describe("App Routing", () => {
    test("displays the Events page at /events", () => {
        render(
            <MemoryRouter initialEntries={["/events"]}>
                <App />
            </MemoryRouter>
        );

        expect(
            screen.getByRole("heading", { name: "Discover Events" })
        ).toBeInTheDocument();
    });

    test("displays the Login page at /login", () => {
        render(
            <MemoryRouter initialEntries={["/login"]}>
                <App />
            </MemoryRouter>
        );

        expect(
            screen.getByRole("heading", { name: "Welcome back" })
        ).toBeInTheDocument();
    });

    test("redirects / to /events", () => {
        render(
            <MemoryRouter initialEntries={["/"]}>
                <App />
                <LocationDisplay />
            </MemoryRouter>
        );

        expect(
            screen.getByRole("heading", { name: "Discover Events" })
        ).toBeInTheDocument();

        expect(screen.getByTestId("location-pathname")).toHaveTextContent(
            "/events"
        );
    });

    test("navigates from Events to Login when clicking Login", async () => {
        const user = userEvent.setup();

        render(
            <MemoryRouter initialEntries={["/events"]}>
                <App />
            </MemoryRouter>
        );

        await user.click(screen.getByRole("link", { name: "Login" }));

        expect(
            screen.getByRole("heading", { name: "Welcome back" })
        ).toBeInTheDocument();

        expect(
            screen.queryByRole("heading", { name: "Discover Events" })
        ).not.toBeInTheDocument();
    });

    test("navigates from Login to Events when clicking Explore", async () => {
        const user = userEvent.setup();

        render(
            <MemoryRouter initialEntries={["/login"]}>
                <App />
            </MemoryRouter>
        );

        await user.click(screen.getByRole("link", { name: "Explore" }));

        expect(
            screen.getByRole("heading", { name: "Discover Events" })
        ).toBeInTheDocument();

        expect(
            screen.queryByRole("heading", { name: "Welcome back" })
        ).not.toBeInTheDocument();
    });

    test("keeps Navbar visible on both Events and Login pages", () => {
        const { unmount } = render(
            <MemoryRouter initialEntries={["/events"]}>
                <App />
            </MemoryRouter>
        );

        expect(screen.getByText("Evently")).toBeInTheDocument();

        unmount();

        render(
            <MemoryRouter initialEntries={["/login"]}>
                <App />
            </MemoryRouter>
        );

        expect(screen.getByText("Evently")).toBeInTheDocument();
    });
});
