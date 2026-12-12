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


// Retrieve all bookings belonging to a specific user.
export const findBookingsByUserId = async (userId: string) => {
    return prisma.booking.findMany({
        where: {
            userId
        },
        include: {
            event: true
        },
        orderBy: {
            bookedAt: "desc"
        }
    });
};


// Find a specific booking belonging to a particular user.
export const findBookingById = async (
    bookingId: string,
    userId: string
) => {
    return prisma.booking.findFirst({
        where: {
            id: bookingId,
            userId
        },
        include: {
            event: true
        }
    });
};

// Cancel a booking and restore the event's available seats.
export const cancelBooking = async (
    bookingId: string,
    userId: string
) => {
    // All cancellation operations must succeed or fail together.
    return prisma.$transaction(async (tx) => {

        // Find the booking only if it belongs to this user.
        const booking = await tx.booking.findFirst({
            where: {
                id: bookingId,
                userId
            },
            include: {
                event: true
            }
        });

        // Do not reveal whether another user's booking exists.
        if (!booking) {
            throw new Error("BOOKING_NOT_FOUND");
        }

        // A cancelled booking cannot be cancelled again.
        if (booking.status === "CANCELLED") {
            throw new Error("BOOKING_ALREADY_CANCELLED");
        }

        // Cancellation must happen more than 12 hours before the event.
        const twelveHoursInMilliseconds = 12 * 60 * 60 * 1000;
        const timeUntilEvent =
            booking.event.dateTime.getTime() - Date.now();

        if (timeUntilEvent <= twelveHoursInMilliseconds) {
            throw new Error("CANCELLATION_DEADLINE_PASSED");
        }

        // Change the status only if the booking is still confirmed.
        // This also protects against two cancellation requests racing.
        const cancellation = await tx.booking.updateMany({
            where: {
                id: bookingId,
                userId,
                status: "CONFIRMED"
            },
            data: {
                status: "CANCELLED"
            }
        });

        if (cancellation.count === 0) {
            throw new Error("BOOKING_ALREADY_CANCELLED");
        }

        // Return the cancelled tickets to the event.
        await tx.event.update({
            where: {
                id: booking.eventId
            },
            data: {
                availableSeats: {
                    increment: booking.tickets
                }
            }
        });

        // Return the updated booking with its event details.
        return tx.booking.findUnique({
            where: {
                id: bookingId
            },
            include: {
                event: true
            }
        });
    });
};