import { describe, test, expect } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import Events from "./Events";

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
});