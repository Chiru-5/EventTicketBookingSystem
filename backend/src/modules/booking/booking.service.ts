import * as bookingRepository from "./booking.repository";

const CANCELLATION_DEADLINE_MS = 12 * 60 * 60 * 1000;

export const createBooking = async (
    userId: string,
    eventId: string,
    tickets: number
) => {
    return bookingRepository.runInTransaction(async (tx) => {
        const event = await bookingRepository.findEventById(eventId, tx);

        if (!event) {
            throw new Error("EVENT_NOT_FOUND");
        }

        const now = new Date();

        if (event.dateTime <= now) {
            throw new Error("EVENT_NOT_IN_FUTURE");
        }

        const seatUpdate =
            await bookingRepository.decrementEventSeatsIfAvailable(
                eventId,
                tickets,
                now,
                tx
            );

        if (seatUpdate.count === 0) {
            throw new Error("INSUFFICIENT_SEATS");
        }

        const totalPrice = event.ticketPrice.mul(tickets);

        return bookingRepository.insertBooking(
            {
                userId,
                eventId,
                tickets,
                totalPrice
            },
            tx
        );
    });
};

export const getMyBookings = async (userId: string) => {
    return bookingRepository.findBookingsByUserId(userId);
};

export const getBookingById = async (
    bookingId: string,
    userId: string
) => {
    return bookingRepository.findBookingById(bookingId, userId);
};

export const cancelBooking = async (
    bookingId: string,
    userId: string
) => {
    return bookingRepository.runInTransaction(async (tx) => {
        const booking = await bookingRepository.findBookingById(
            bookingId,
            userId,
            tx
        );

        if (!booking) {
            throw new Error("BOOKING_NOT_FOUND");
        }

        if (booking.status === "CANCELLED") {
            throw new Error("BOOKING_ALREADY_CANCELLED");
        }

        const timeUntilEvent =
            booking.event.dateTime.getTime() - Date.now();

        if (timeUntilEvent <= CANCELLATION_DEADLINE_MS) {
            throw new Error("CANCELLATION_DEADLINE_PASSED");
        }

        const cancellation =
            await bookingRepository.markBookingCancelledIfConfirmed(
                bookingId,
                userId,
                tx
            );

        if (cancellation.count === 0) {
            throw new Error("BOOKING_ALREADY_CANCELLED");
        }

        await bookingRepository.incrementEventSeats(
            booking.eventId,
            booking.tickets,
            tx
        );

        return bookingRepository.findBookingWithEventById(bookingId, tx);
    });
};
