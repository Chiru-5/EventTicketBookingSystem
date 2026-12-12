import express, { Request, Response, NextFunction } from "express";
import request from "supertest";
import { Prisma } from "@prisma/client";
import errorHandler from "../middlewares/error.middleware";
import { AppError, AppErrorCode } from "../errors/AppError";

function createMockResponse() {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return res as unknown as Response & {
    status: jest.Mock;
    json: jest.Mock;
  };
}

const mockReq = {} as Request;
const mockNext = jest.fn() as NextFunction;

const domainErrorMappings: Array<{
  code: AppErrorCode;
  message: string;
  expectedStatus: number;
  expectedResponseMessage: string;
}> = [
  {
    code: "EMAIL_ALREADY_EXISTS",
    message: "Email already exists",
    expectedStatus: 409,
    expectedResponseMessage: "Email already exists",
  },
  {
    code: "TOTAL_SEATS_BELOW_BOOKED",
    message: "Total seats cannot be less than already booked seats",
    expectedStatus: 400,
    expectedResponseMessage:
      "Total seats cannot be less than already booked seats",
  },
  {
    code: "INSUFFICIENT_SEATS",
    message: "Not enough seats available",
    expectedStatus: 400,
    expectedResponseMessage: "Not enough seats available",
  },
  {
    code: "EVENT_NOT_FOUND",
    message: "Event not found",
    expectedStatus: 404,
    expectedResponseMessage: "Event not found",
  },
  {
    code: "EVENT_NOT_IN_FUTURE",
    message: "Cannot book tickets for a past event",
    expectedStatus: 400,
    expectedResponseMessage: "Cannot book tickets for a past event",
  },
  {
    code: "BOOKING_NOT_FOUND",
    message: "Booking not found",
    expectedStatus: 404,
    expectedResponseMessage: "Booking not found",
  },
  {
    code: "BOOKING_ALREADY_CANCELLED",
    message: "Booking is already cancelled",
    expectedStatus: 400,
    expectedResponseMessage: "Booking is already cancelled",
  },
  {
    code: "CANCELLATION_DEADLINE_PASSED",
    message:
      "Cancellation is only allowed more than 12 hours before the event",
    expectedStatus: 400,
    expectedResponseMessage:
      "Cancellation is only allowed more than 12 hours before the event",
  },
  {
    code: "INVALID_CREDENTIALS",
    message: "Invalid email or password",
    expectedStatus: 401,
    expectedResponseMessage: "Invalid email or password",
  },
  {
    code: "JWT_SECRET_NOT_CONFIGURED",
    message: "Internal server error",
    expectedStatus: 500,
    expectedResponseMessage: "Internal server error",
  },
];

describe("AppError and errorHandler middleware", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("AppError preserves its code and message", () => {
    const err = new AppError("EVENT_NOT_FOUND", "Event not found");

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
    expect(err.code).toBe("EVENT_NOT_FOUND");
    expect(err.message).toBe("Event not found");
  });

  it.each(domainErrorMappings)(
    "maps AppError $code to HTTP $expectedStatus with exact envelope",
    ({ code, message, expectedStatus, expectedResponseMessage }) => {
      const res = createMockResponse();
      const err = new AppError(code, message);

      errorHandler(err, mockReq, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(expectedStatus);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: expectedResponseMessage,
      });
    }
  );

  it("maps Prisma P2002 error to HTTP 409", () => {
    const res = createMockResponse();
    const err = new Prisma.PrismaClientKnownRequestError("Unique constraint", {
      code: "P2002",
      clientVersion: "6.19.3",
    });

    errorHandler(err, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Event code already exists",
    });
  });

  it("maps Prisma P2003 error to HTTP 409", () => {
    const res = createMockResponse();
    const err = new Prisma.PrismaClientKnownRequestError("FK constraint", {
      code: "P2003",
      clientVersion: "6.19.3",
    });

    errorHandler(err, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Cannot delete event because bookings exist",
    });
  });

  it("maps Prisma unknown request error containing 23001 to HTTP 409", () => {
    const res = createMockResponse();
    const err = new Prisma.PrismaClientUnknownRequestError(
      "Database error code 23001 restrict violation",
      { clientVersion: "6.19.3" }
    );

    errorHandler(err, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Cannot delete event because bookings exist",
    });
  });

  it("maps unexpected ordinary Error to HTTP 500 with Internal server error", () => {
    const res = createMockResponse();
    const err = new Error("Something unexpected happened");

    errorHandler(err, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Internal server error",
    });
  });

  it("maps malformed JSON payloads from express.json() to HTTP 400", async () => {
    const app = express();
    app.use(express.json());
    app.post("/test-json", (req, res) => {
      res.status(200).json({ success: true, data: req.body });
    });
    app.use(errorHandler);

    const response = await request(app)
      .post("/test-json")
      .set("Content-Type", "application/json")
      .send('{"name":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid JSON payload",
    });
  });
});
