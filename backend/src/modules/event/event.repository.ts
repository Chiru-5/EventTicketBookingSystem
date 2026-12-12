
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
    category?: string,
    date?: string
) => {
    // Calculate the beginning of the requested UTC calendar date.
    const startDate = date
        ? new Date(`${date}T00:00:00.000Z`)
        : undefined;

    // Calculate the beginning of the following UTC calendar date.
    const endDate = startDate
        ? new Date(startDate.getTime() + 24 * 60 * 60 * 1000)
        : undefined;

    return prisma.event.findMany({
        where: {
            // Filter by event name.
            ...(search && {
                name: {
                    contains: search,
                    mode: "insensitive"
                }
            }),

            // Filter by category.
            ...(category && {
                category: {
                    equals: category,
                    mode: "insensitive"
                }
            }),

            // Filter events within the requested calendar date.
            ...(startDate && endDate && {
                dateTime: {
                    gte: startDate,
                    lt: endDate
                }
            })
        },
        orderBy: {
            dateTime: "asc"
        }
    });
};



// Find one event using its unique database ID.
export const findEventById = async (id: string) => {
    return prisma.event.findUnique({
        where: {
            id
        }
    });
};


// Update an existing event in the database.
export const updateEvent = async (
    id: string,
    data: Prisma.EventUpdateInput
) => {
    return prisma.event.update({
        where: {
            id
        },
        data
    });
};


// Delete an event from the database using its ID.
export const deleteEvent = async (id: string) => {
    return prisma.event.delete({
        where: {
            id
        }
    });
};