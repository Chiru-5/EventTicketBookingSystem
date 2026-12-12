import * as bookingRepository from "./booking.repository";

// Apply booking business logic before saving the booking.
export const createBooking = async (
    userId: string,
    eventId: string,
    tickets: number
) => {
    return bookingRepository.createBooking(
        userId,
        eventId,
        tickets
    );
};