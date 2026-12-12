import { describe, test, expect } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import Events from "./Events";
import userEvent from "@testing-library/user-event";

describe("Events Page", () => {
    test("displays the page heading", () => {
        render(<Events />);

        expect(
            screen.getByRole("heading", {
                name: "Discover Events",
            })
        ).toBeInTheDocument();
    });

    test("displays the event search input", () => {
        render(<Events />);

        expect(
            screen.getByPlaceholderText("Search events by name...")
        ).toBeInTheDocument();
    });


    test("displays the Upcoming Events section heading", () => {
        render(<Events />);

        expect(
            screen.getByRole("heading", {
                name: "Upcoming Events",
            })
        ).toBeInTheDocument();
    });

    test("displays all upcoming event cards", () => {
        render(<Events />);

        expect(screen.getByText("Tech Conference 2026")).toBeInTheDocument();
        expect(screen.getByText("Music Festival")).toBeInTheDocument();
        expect(screen.getByText("Startup Networking Event")).toBeInTheDocument();
    });


    test("filters events by name when the user searches", async () => {
        const user = userEvent.setup();

        render(<Events />);

        const searchInput = screen.getByPlaceholderText(
            "Search events by name..."
        );

        await user.type(searchInput, "Music");

        expect(screen.getByText("Music Festival")).toBeInTheDocument();

        expect(
            screen.queryByText("Tech Conference 2026")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByText("Startup Networking Event")
        ).not.toBeInTheDocument();
    });

    test("displays a message when no events match the search", async () => {
        const user = userEvent.setup();

        render(<Events />);

        const searchInput = screen.getByPlaceholderText(
            "Search events by name..."
        );

        await user.type(searchInput, "Cricket");

        expect(screen.getByText("No events found.")).toBeInTheDocument();
    });

    test("displays all events again when the search is cleared", async () => {
        const user = userEvent.setup();

        render(<Events />);

        const searchInput = screen.getByPlaceholderText(
            "Search events by name..."
        );

        // First, filter the events.
        await user.type(searchInput, "Music");

        expect(screen.getByText("Music Festival")).toBeInTheDocument();
        expect(screen.queryByText("Tech Conference 2026")).not.toBeInTheDocument();

        // Clear the search input.
        await user.clear(searchInput);

        // All events should become visible again.
        expect(screen.getByText("Music Festival")).toBeInTheDocument();
        expect(screen.getByText("Tech Conference 2026")).toBeInTheDocument();
        expect(screen.getByText("Startup Networking Event")).toBeInTheDocument();
    });


    test("filters events by category", async () => {
        const user = userEvent.setup();

        render(<Events />);

        const categoryFilter = screen.getByRole("combobox", {
            name: "Filter by category",
        });

        await user.selectOptions(categoryFilter, "Music");

        expect(screen.getByText("Music Festival")).toBeInTheDocument();

        expect(
            screen.queryByText("Tech Conference 2026")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByText("Startup Networking Event")
        ).not.toBeInTheDocument();
    });

    test("combines name search and category filtering", async () => {
        const user = userEvent.setup();

        render(<Events />);

        const searchInput = screen.getByPlaceholderText(
            "Search events by name..."
        );

        const categoryFilter = screen.getByRole("combobox", {
            name: "Filter by category",
        });

        await user.type(searchInput, "Festival");
        await user.selectOptions(categoryFilter, "Music");

        expect(screen.getByText("Music Festival")).toBeInTheDocument();

        expect(
            screen.queryByText("Tech Conference 2026")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByText("Startup Networking Event")
        ).not.toBeInTheDocument();
    });
});