import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

type DbClient = Prisma.TransactionClient | typeof prisma;

export const runInTransaction = async <T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> => {
    return prisma.$transaction(fn);
};

export const findEventById = async (
    eventId: string,
    db: DbClient = prisma
) => {
    return db.event.findUnique({
        where: {
            id: eventId
        }
    });
};

export const decrementEventSeatsIfAvailable = async (
    eventId: string,
    tickets: number,
    now: Date,
    db: DbClient = prisma
) => {
    return db.event.updateMany({
        where: {
            id: eventId,
            availableSeats: {
                gte: tickets
            },
            dateTime: {
                gt: now
            }
        },
        data: {
            availableSeats: {
                decrement: tickets
            }
        }
    });
};

export const insertBooking = async (
    data: {
        userId: string;
        eventId: string;
        tickets: number;
        totalPrice: Prisma.Decimal;
    },
    db: DbClient = prisma
) => {
    return db.booking.create({
        data
    });
};

export const findBookingsByUserId = async (userId: string) => {
    return prisma.booking.findMany({
        where: {
            userId
        },
        include: {
            event: true
        },
        orderBy: {
            bookedAt: "desc"
        }
    });
};

export const findBookingById = async (
    bookingId: string,
    userId: string,
    db: DbClient = prisma
) => {
    return db.booking.findFirst({
        where: {
            id: bookingId,
            userId
        },
        include: {
            event: true
        }
    });
};

export const markBookingCancelledIfConfirmed = async (
    bookingId: string,
    userId: string,
    db: DbClient = prisma
) => {
    return db.booking.updateMany({
        where: {
            id: bookingId,
            userId,
            status: "CONFIRMED"
        },
        data: {
            status: "CANCELLED"
        }
    });
};

export const incrementEventSeats = async (
    eventId: string,
    tickets: number,
    db: DbClient = prisma
) => {
    return db.event.update({
        where: {
            id: eventId
        },
        data: {
            availableSeats: {
                increment: tickets
            }
        }
    });
};

export const findBookingWithEventById = async (
    bookingId: string,
    db: DbClient = prisma
) => {
    return db.booking.findUnique({
        where: {
            id: bookingId
        },
        include: {
            event: true
        }
    });
};
