import { Prisma } from "@prisma/client";
import * as bookingService from "../modules/booking/booking.service";
import * as bookingRepository from "../modules/booking/booking.repository";

const mockTx = {} as Prisma.TransactionClient;

const mockRepository = bookingRepository as unknown as {
  runInTransaction: jest.Mock;
  findEventById: jest.Mock;
  decrementEventSeatsIfAvailable: jest.Mock;
  insertBooking: jest.Mock;
  findBookingById: jest.Mock;
  markBookingCancelledIfConfirmed: jest.Mock;
  incrementEventSeats: jest.Mock;
  findBookingWithEventById: jest.Mock;
  createBooking: jest.Mock;
  cancelBooking: jest.Mock;
};

jest.mock("../modules/booking/booking.repository", () => ({
  runInTransaction: jest.fn(
    async <T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) => fn(mockTx)
  ),
  findEventById: jest.fn(),
  decrementEventSeatsIfAvailable: jest.fn(),
  insertBooking: jest.fn(),
  findBookingsByUserId: jest.fn(),
  findBookingById: jest.fn(),
  markBookingCancelledIfConfirmed: jest.fn(),
  incrementEventSeats: jest.fn(),
  findBookingWithEventById: jest.fn(),
  createBooking: jest.fn(),
  cancelBooking: jest.fn(),
}));

const FIXED_NOW = new Date("2027-01-10T12:00:00.000Z");
const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

const createMockEvent = (overrides: Record<string, unknown> = {}) => ({
  id: "event-1",
  eventCode: "EVT-1",
  name: "Tech Conference",
  venue: "Main Hall",
  category: "Technology",
  dateTime: new Date("2027-01-20T12:00:00.000Z"),
  ticketPrice: new Prisma.Decimal("250.50"),
  totalSeats: 100,
  availableSeats: 20,
  createdAt: new Date("2027-01-01T00:00:00.000Z"),
  ...overrides,
});

const createMockBooking = (overrides: Record<string, unknown> = {}) => ({
  id: "booking-1",
  userId: "user-1",
  eventId: "event-1",
  tickets: 3,
  totalPrice: new Prisma.Decimal("751.50"),
  status: "CONFIRMED" as const,
  bookedAt: new Date("2027-01-10T10:00:00.000Z"),
  event: createMockEvent(),
  ...overrides,
});

describe("booking.service unit tests", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(FIXED_NOW);
    jest.clearAllMocks();
    mockRepository.runInTransaction.mockImplementation(
      async <T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) => fn(mockTx)
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("createBooking", () => {
    it("rejects when the event does not exist", async () => {
      mockRepository.findEventById.mockResolvedValue(null);

      await expect(
        bookingService.createBooking("user-1", "missing-event", 2)
      ).rejects.toMatchObject({
        code: "EVENT_NOT_FOUND",
        message: "Event not found",
      });
    });

    it("rejects when the event is in the past", async () => {
      mockRepository.findEventById.mockResolvedValue(
        createMockEvent({
          dateTime: new Date(FIXED_NOW.getTime() - 60_000),
        })
      );

      await expect(
        bookingService.createBooking("user-1", "event-1", 2)
      ).rejects.toMatchObject({
        code: "EVENT_NOT_IN_FUTURE",
        message: "Cannot book tickets for a past event",
      });
    });

    it("rejects when atomic seat decrement returns count 0 and does not insert booking", async () => {
      mockRepository.findEventById.mockResolvedValue(createMockEvent());
      mockRepository.decrementEventSeatsIfAvailable.mockResolvedValue({
        count: 0,
      });

      await expect(
        bookingService.createBooking("user-1", "event-1", 5)
      ).rejects.toMatchObject({
        code: "INSUFFICIENT_SEATS",
        message: "Not enough seats available",
      });

      expect(mockRepository.insertBooking).not.toHaveBeenCalled();
    });

    it("calculates total price using Prisma Decimal and inserts booking with expected fields", async () => {
      const event = createMockEvent({
        ticketPrice: new Prisma.Decimal("199.95"),
      });
      const expectedTotal = event.ticketPrice.mul(3);
      const savedBooking = createMockBooking({
        tickets: 3,
        totalPrice: expectedTotal,
      });

      mockRepository.findEventById.mockResolvedValue(event);
      mockRepository.decrementEventSeatsIfAvailable.mockResolvedValue({
        count: 1,
      });
      mockRepository.insertBooking.mockResolvedValue(savedBooking);

      const result = await bookingService.createBooking("user-1", "event-1", 3);

      expect(mockRepository.insertBooking).toHaveBeenCalledWith(
        {
          userId: "user-1",
          eventId: "event-1",
          tickets: 3,
          totalPrice: expectedTotal,
        },
        mockTx
      );
      expect(result).toEqual(savedBooking);
    });
  });

  describe("cancelBooking", () => {
    it("rejects when the booking does not exist or belongs to another user", async () => {
      mockRepository.findBookingById.mockResolvedValue(null);

      await expect(
        bookingService.cancelBooking("booking-1", "other-user")
      ).rejects.toMatchObject({
        code: "BOOKING_NOT_FOUND",
        message: "Booking not found",
      });
    });

    it("rejects an already-cancelled booking", async () => {
      mockRepository.findBookingById.mockResolvedValue(
        createMockBooking({ status: "CANCELLED" })
      );

      await expect(
        bookingService.cancelBooking("booking-1", "user-1")
      ).rejects.toMatchObject({
        code: "BOOKING_ALREADY_CANCELLED",
        message: "Booking is already cancelled",
      });
    });

    it("rejects cancellation when less than 12 hours remain", async () => {
      mockRepository.findBookingById.mockResolvedValue(
        createMockBooking({
          event: createMockEvent({
            dateTime: new Date(FIXED_NOW.getTime() + TWELVE_HOURS_MS - 1000),
          }),
        })
      );

      await expect(
        bookingService.cancelBooking("booking-1", "user-1")
      ).rejects.toMatchObject({
        code: "CANCELLATION_DEADLINE_PASSED",
        message:
          "Cancellation is only allowed more than 12 hours before the event",
      });
    });

    it("rejects cancellation when exactly 12 hours remain", async () => {
      mockRepository.findBookingById.mockResolvedValue(
        createMockBooking({
          event: createMockEvent({
            dateTime: new Date(FIXED_NOW.getTime() + TWELVE_HOURS_MS),
          }),
        })
      );

      await expect(
        bookingService.cancelBooking("booking-1", "user-1")
      ).rejects.toMatchObject({
        code: "CANCELLATION_DEADLINE_PASSED",
        message:
          "Cancellation is only allowed more than 12 hours before the event",
      });
    });

    it("rejects when atomic cancellation update returns count 0 and does not restore seats", async () => {
      mockRepository.findBookingById.mockResolvedValue(createMockBooking());
      mockRepository.markBookingCancelledIfConfirmed.mockResolvedValue({
        count: 0,
      });

      await expect(
        bookingService.cancelBooking("booking-1", "user-1")
      ).rejects.toMatchObject({
        code: "BOOKING_ALREADY_CANCELLED",
        message: "Booking is already cancelled",
      });

      expect(mockRepository.incrementEventSeats).not.toHaveBeenCalled();
    });

    it("restores the correct number of seats and returns the updated booking on success", async () => {
      const existingBooking = createMockBooking({ tickets: 4 });
      const updatedBooking = createMockBooking({
        tickets: 4,
        status: "CANCELLED",
        event: createMockEvent({ availableSeats: 24 }),
      });

      mockRepository.findBookingById.mockResolvedValue(existingBooking);
      mockRepository.markBookingCancelledIfConfirmed.mockResolvedValue({
        count: 1,
      });
      mockRepository.incrementEventSeats.mockResolvedValue(undefined);
      mockRepository.findBookingWithEventById.mockResolvedValue(updatedBooking);

      const result = await bookingService.cancelBooking("booking-1", "user-1");

      expect(mockRepository.incrementEventSeats).toHaveBeenCalledWith(
        "event-1",
        4,
        mockTx
      );
      expect(mockRepository.findBookingWithEventById).toHaveBeenCalledWith(
        "booking-1",
        mockTx
      );
      expect(result).toEqual(updatedBooking);
    });
  });
});
