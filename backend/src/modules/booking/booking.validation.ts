import { z } from "zod";

// Validate the information required to book tickets.
export const createBookingSchema = z.object({
    eventId: z.string().uuid("Invalid event ID"),

    // Ticket quantity must be a positive whole number.
    tickets: z.number().int().positive(
        "Ticket quantity must be a positive integer"
    )
});