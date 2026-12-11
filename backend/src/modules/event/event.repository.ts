
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

// Save the event in PostgreSQL using Prisma.
export const createEvent = async (data: Prisma.EventCreateInput) => {
    return prisma.event.create({
        data
    });
};
// Retrieve all events from the database.

export const findAllEvents = async (search?: string) => {
    return prisma.event.findMany({
        where: search
            ? {
                name: {
                    contains: search,
                    mode: "insensitive"
                }
            }
            : undefined,
        orderBy: {
            dateTime: "asc"
        }
    });
};
