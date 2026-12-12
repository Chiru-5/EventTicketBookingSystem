import { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { AppError, AppErrorCode } from "../errors/AppError";

const ERROR_RESPONSE_MAP: Record<
  AppErrorCode,
  { statusCode: number; message: string }
> = {
  EMAIL_ALREADY_EXISTS: {
    statusCode: 409,
    message: "Email already exists",
  },
  TOTAL_SEATS_BELOW_BOOKED: {
    statusCode: 400,
    message: "Total seats cannot be less than already booked seats",
  },
  INSUFFICIENT_SEATS: {
    statusCode: 400,
    message: "Not enough seats available",
  },
  EVENT_NOT_FOUND: {
    statusCode: 404,
    message: "Event not found",
  },
  EVENT_NOT_IN_FUTURE: {
    statusCode: 400,
    message: "Cannot book tickets for a past event",
  },
  BOOKING_NOT_FOUND: {
    statusCode: 404,
    message: "Booking not found",
  },
  BOOKING_ALREADY_CANCELLED: {
    statusCode: 400,
    message: "Booking is already cancelled",
  },
  CANCELLATION_DEADLINE_PASSED: {
    statusCode: 400,
    message: "Cancellation is only allowed more than 12 hours before the event",
  },
  INVALID_CREDENTIALS: {
    statusCode: 401,
    message: "Invalid email or password",
  },
  JWT_SECRET_NOT_CONFIGURED: {
    statusCode: 500,
    message: "Internal server error",
  },
};

const isMalformedJsonError = (error: unknown): boolean => {
  if (!(error instanceof SyntaxError)) {
    return false;
  }

  const parserError = error as SyntaxError & {
    status?: number;
    statusCode?: number;
    type?: string;
  };

  return (
    parserError.type === "entity.parse.failed" &&
    (parserError.status === 400 || parserError.statusCode === 400)
  );
};

const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (isMalformedJsonError(error)) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  if (error instanceof AppError) {
    const mapped = ERROR_RESPONSE_MAP[error.code];

    if (mapped) {
      return res.status(mapped.statusCode).json({
        success: false,
        message: mapped.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }

  // Handle Prisma database errors.
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Handle duplicate event codes.
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Event code already exists",
      });
    }

    // Handle foreign-key constraint violations.
    if (error.code === "P2003") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete event because bookings exist",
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
      message: "Cannot delete event because bookings exist",
    });
  }

  // Handle unexpected errors.
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export default errorHandler;
