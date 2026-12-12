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