
import { ErrorRequestHandler } from "express";

// Centralized handler for errors passed using next(error).
const errorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  next
) => {
  // Handle duplicate email registration.
  if (
    error instanceof Error &&
    error.message === "EMAIL_ALREADY_EXISTS"
  ) {
    return res.status(409).json({
      success: false,
      message: "Email already exists"
    });
  }

  // Handle unexpected errors.
  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};

export default errorHandler;
