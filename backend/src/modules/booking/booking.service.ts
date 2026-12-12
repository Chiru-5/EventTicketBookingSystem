import * as bookingRepository from "./booking.repository";
import { AppError } from "../../errors/AppError";

const CANCELLATION_DEADLINE_MS = 12 * 60 * 60 * 1000;

export const createBooking = async (
    userId: string,
    eventId: string,
    tickets: number
) => {
    return bookingRepository.runInTransaction(async (tx) => {
        const event = await bookingRepository.findEventById(eventId, tx);

        if (!event) {
            throw new AppError("EVENT_NOT_FOUND", "Event not found");
        }

        const now = new Date();

        if (event.dateTime <= now) {
            throw new AppError(
                "EVENT_NOT_IN_FUTURE",
                "Cannot book tickets for a past event"
            );
        }

        const seatUpdate =
            await bookingRepository.decrementEventSeatsIfAvailable(
                eventId,
                tickets,
                now,
                tx
            );

        if (seatUpdate.count === 0) {
            throw new AppError(
                "INSUFFICIENT_SEATS",
                "Not enough seats available"
            );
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
            throw new AppError("BOOKING_NOT_FOUND", "Booking not found");
        }

        if (booking.status === "CANCELLED") {
            throw new AppError(
                "BOOKING_ALREADY_CANCELLED",
                "Booking is already cancelled"
            );
        }

        const timeUntilEvent =
            booking.event.dateTime.getTime() - Date.now();

        if (timeUntilEvent <= CANCELLATION_DEADLINE_MS) {
            throw new AppError(
                "CANCELLATION_DEADLINE_PASSED",
                "Cancellation is only allowed more than 12 hours before the event"
            );
        }

        const cancellation =
            await bookingRepository.markBookingCancelledIfConfirmed(
                bookingId,
                userId,
                tx
            );

        if (cancellation.count === 0) {
            throw new AppError(
                "BOOKING_ALREADY_CANCELLED",
                "Booking is already cancelled"
            );
        }

        await bookingRepository.incrementEventSeats(
            booking.eventId,
            booking.tickets,
            tx
        );

        return bookingRepository.findBookingWithEventById(bookingId, tx);
    });
};
