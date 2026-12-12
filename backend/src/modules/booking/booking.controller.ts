import { RequestHandler } from "express";
import * as bookingService from "./booking.service";

// Handle requests to book event tickets.
export const createBooking: RequestHandler = async (
    req,
    res,
    next
) => {
    try {
        const userId = req.user?.userId;

        // Authentication middleware should provide the user ID.
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const { eventId, tickets } = req.body;

        const booking = await bookingService.createBooking(
            userId,
            eventId,
            tickets
        );

        return res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: booking
        });
    } catch (error) {
        next(error);
    }
};

// Return the authenticated user's booking history.
export const getMyBookings: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const bookings = await bookingService.getMyBookings(userId);

        return res.status(200).json({
            success: true,
            data: bookings
        });
    } catch (error) {
        next(error);
    }
};


// Return details of a specific booking.
export const getBookingById: RequestHandler = async (req, res, next) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const bookingId = req.params.id;

        if (typeof bookingId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await bookingService.getBookingById(
            bookingId,
            userId
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: booking
        });
    } catch (error) {
        next(error);
    }
};


// Cancel a booking belonging to the authenticated user.
export const cancelBooking: RequestHandler = async (
    req,
    res,
    next
) => {
    try {
        const userId = req.user?.userId;

        // Authentication middleware should provide the user ID.
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const bookingId = req.params.id;

        if (typeof bookingId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await bookingService.cancelBooking(
            bookingId,
            userId
        );

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: booking
        });
    } catch (error) {
        next(error);
    }
};