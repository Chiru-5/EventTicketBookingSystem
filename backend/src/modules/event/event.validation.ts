
import { z } from "zod";

// Validate the data required to create an event.
export const createEventSchema = z.object({
    eventCode: z.string().trim().min(1, "Event code is required"),

    name: z.string().trim().min(2, "Event name must contain at least 2 characters"),

    venue: z.string().trim().min(1, "Venue is required"),

    category: z.string().trim().min(1, "Category is required"),

    // Accept a valid ISO date-time string only if it is in the future.
    dateTime: z.string().datetime().refine(
        (value) => new Date(value).getTime() > Date.now(),
        "Event date must be in the future"
    ),

    ticketPrice: z.number().positive("Ticket price must be greater than zero"),

    totalSeats: z.number().int().positive("Total seats must be a positive integer")
});
