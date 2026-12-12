import { describe, test, expect } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen } from "@testing-library/react";
import EventCard from "./EventCard";


describe("EventCard", () => {
    test("displays the event name", () => {
        render(
            <EventCard
                name="Tech Conference 2026"
                category="Technology"
                dateTime="2026-12-20T10:00:00.000Z"
                ticketPrice={500}
            />
        );

        expect(
            screen.getByText("Tech Conference 2026")
        ).toBeInTheDocument();
    });

    test("displays the event category", () => {
        render(
            <EventCard
                name="Tech Conference 2026"
                category="Technology"
                dateTime="2026-12-20T10:00:00.000Z"
                ticketPrice={500}
            />
        );

        expect(
            screen.getByText("Technology")
        ).toBeInTheDocument();
    });

    test("displays the event date", () => {
        render(
            <EventCard
                name="Tech Conference 2026"
                category="Technology"
                dateTime="2026-12-20T10:00:00.000Z"
                ticketPrice={500}
            />
        );

        expect(
            screen.getByText(/December 20, 2026/)
        ).toBeInTheDocument();
    });

    test("displays the ticket price", () => {
        render(
            <EventCard
                name="Tech Conference 2026"
                category="Technology"
                dateTime="2026-12-20T10:00:00.000Z"
                ticketPrice={500}
            />
        );

        expect(screen.getByText("₹500")).toBeInTheDocument();
    });
});