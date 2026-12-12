export type AppErrorCode =
  | "EMAIL_ALREADY_EXISTS"
  | "TOTAL_SEATS_BELOW_BOOKED"
  | "INSUFFICIENT_SEATS"
  | "EVENT_NOT_FOUND"
  | "EVENT_NOT_IN_FUTURE"
  | "BOOKING_NOT_FOUND"
  | "BOOKING_ALREADY_CANCELLED"
  | "CANCELLATION_DEADLINE_PASSED"
  | "INVALID_CREDENTIALS"
  | "JWT_SECRET_NOT_CONFIGURED";

export class AppError extends Error {
  public readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = "AppError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
