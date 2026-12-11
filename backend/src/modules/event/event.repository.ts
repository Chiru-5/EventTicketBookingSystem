
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

// Save the event in PostgreSQL using Prisma.
export const createEvent = async (data: Prisma.EventCreateInput) => {
    return prisma.event.create({
        data
    });
};
