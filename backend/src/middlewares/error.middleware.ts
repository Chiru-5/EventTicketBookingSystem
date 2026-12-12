
import { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";

const errorHandler: ErrorRequestHandler = (
    error,
    req,
    res,
    next
) => {
    // Handle duplicate email during registration.
    if (
        error instanceof Error &&
        error.message === "EMAIL_ALREADY_EXISTS"
    ) {
        return res.status(409).json({
            success: false,
            message: "Email already exists"
        });
    }

    // Handle Prisma database errors.
    if (error instanceof Prisma.PrismaClientKnownRequestError) {

        // Handle duplicate event codes.
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Event code already exists"
            });
        }

        // Handle foreign-key constraint violations.
        if (error.code === "P2003") {
            return res.status(409).json({
                success: false,
                message: "Cannot delete event because bookings exist"
            });
        }
    }

    // Handle PostgreSQL RESTRICT constraint violations.
    if (
        error instanceof Prisma.PrismaClientUnknownRequestError &&
        error.message.includes("23001")
    ) {
        return res.status(409).json({
            success: false,
            message: "Cannot delete event because bookings exist"
        });
    }

    // Handle attempts to reduce event capacity below booked seats.
    if (
        error instanceof Error &&
        error.message ===
        "Total seats cannot be less than already booked seats"
    ) {
        return res.status(400).json({
            success: false,
            message: "Total seats cannot be less than already booked seats"
        });
    }

    // Handle booking requests when insufficient seats are available.
    if (
        error instanceof Error &&
        error.message === "INSUFFICIENT_SEATS"
    ) {
        return res.status(400).json({
            success: false,
            message: "Not enough seats available"
        });
    }

    // Handle booking requests for events that do not exist.
    if (
        error instanceof Error &&
        error.message === "EVENT_NOT_FOUND"
    ) {
        return res.status(404).json({
            success: false,
            message: "Event not found"
        });
    }

    // Handle booking requests for events that have already taken place.
    if (
        error instanceof Error &&
        error.message === "EVENT_NOT_IN_FUTURE"
    ) {
        return res.status(400).json({
            success: false,
            message: "Cannot book tickets for a past event"
        });
    }

    // Handle cancellation requests for bookings that do not exist
    // or do not belong to the authenticated user.
    if (
        error instanceof Error &&
        error.message === "BOOKING_NOT_FOUND"
    ) {
        return res.status(404).json({
            success: false,
            message: "Booking not found"
        });
    }

    // Handle attempts to cancel an already cancelled booking.
    if (
        error instanceof Error &&
        error.message === "BOOKING_ALREADY_CANCELLED"
    ) {
        return res.status(400).json({
            success: false,
            message: "Booking is already cancelled"
        });
    }

    // Handle cancellation requests made within the 12-hour deadline.
    if (
        error instanceof Error &&
        error.message === "CANCELLATION_DEADLINE_PASSED"
    ) {
        return res.status(400).json({
            success: false,
            message: "Cancellation is only allowed more than 12 hours before the event"
        });
    }

    // Handle incorrect login credentials.
    if (
        error instanceof Error &&
        error.message === "INVALID_CREDENTIALS"
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password"
        });
    }

    // Handle missing JWT configuration as a server error.
    if (
        error instanceof Error &&
        error.message === "JWT_SECRET_NOT_CONFIGURED"
    ) {
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }

    // Handle unexpected errors.
    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

export default errorHandler;
