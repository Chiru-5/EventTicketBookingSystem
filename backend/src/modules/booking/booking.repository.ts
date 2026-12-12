import { prisma } from "../../config/database";

// Create a booking and reduce available seats atomically.
export const createBooking = async (
    userId: string,
    eventId: string,
    tickets: number
) => {
    // Both database operations must succeed together.
    return prisma.$transaction(async (tx) => {

        // Find the event before calculating the booking price.
        const event = await tx.event.findUnique({
            where: {
                id: eventId
            }
        });

        if (!event) {
            throw new Error("EVENT_NOT_FOUND");
        }

        // Users cannot book tickets for past events.
        const now = new Date();

        if (event.dateTime <= now) {
            throw new Error("EVENT_NOT_IN_FUTURE");
        }

        // Reduce seats only if enough are still available.
        const seatUpdate = await tx.event.updateMany({
            where: {
                id: eventId,
                availableSeats: {
                    gte: tickets
                },
                dateTime: {
                    gt: now
                }
            },
            data: {
                availableSeats: {
                    decrement: tickets
                }
            }
        });

        // If no event row was updated, the booking cannot proceed.
        if (seatUpdate.count === 0) {
            throw new Error("INSUFFICIENT_SEATS");
        }

        // Calculate the total booking price.
        const totalPrice = event.ticketPrice.mul(tickets);

        // Save the booking in the database.
        return tx.booking.create({
            data: {
                userId,
                eventId,
                tickets,
                totalPrice
            }
        });
    });
};