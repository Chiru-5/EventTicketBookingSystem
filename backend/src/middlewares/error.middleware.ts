
import { ErrorRequestHandler } from "express";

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
