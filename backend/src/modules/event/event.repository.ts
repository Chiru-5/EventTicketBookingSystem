
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

// Save the event in PostgreSQL using Prisma.
export const createEvent = async (data: Prisma.EventCreateInput) => {
    return prisma.event.create({
        data
    });
};
// Retrieve all events from the database.


export const findAllEvents = async (
    search?: string,
    category?: string
) => {
    return prisma.event.findMany({
        where: {
            // Filter by event name when a search term is provided.
            ...(search && {
                name: {
                    contains: search,
                    mode: "insensitive"
                }
            }),

            // Filter by category when a category is provided.
            ...(category && {
                category: {
                    equals: category,
                    mode: "insensitive"
                }
            })
        },
        orderBy: {
            dateTime: "asc"
        }
    });
};
