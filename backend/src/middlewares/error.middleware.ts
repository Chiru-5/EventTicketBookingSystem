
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
