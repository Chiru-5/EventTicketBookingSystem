
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

// Save the event in PostgreSQL using Prisma.
export const createEvent = async (data: Prisma.EventCreateInput) => {
    return prisma.event.create({
        data
    });
};
// Retrieve all events from the database.
export const findAllEvents = async () => {
    return prisma.event.findMany({
        orderBy: {
            dateTime: "asc"
        }
    });
};