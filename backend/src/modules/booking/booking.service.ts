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

// Get the booking history of a specific user.
export const getMyBookings = async (userId: string) => {
    return bookingRepository.findBookingsByUserId(userId);
};


// Retrieve one booking belonging to the authenticated user.
export const getBookingById = async (
    bookingId: string,
    userId: string
) => {
    return bookingRepository.findBookingById(bookingId, userId);
};

// Cancel a booking belonging to the authenticated user.
export const cancelBooking = async (
    bookingId: string,
    userId: string
) => {
    return bookingRepository.cancelBooking(bookingId, userId);
};