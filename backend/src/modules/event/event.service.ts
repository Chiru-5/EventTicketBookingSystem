
import * as eventRepository from "./event.repository";
import { AppError } from "../../errors/AppError";

// Data received after request validation.
type CreateEventData = {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    totalSeats: number;
};


// Data required to update an event.
type UpdateEventData = {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    totalSeats: number;
};

// Apply business rules before saving an event.
export const createEvent = async (data: CreateEventData) => {

    // Convert the date string into a JavaScript Date object.
    const eventDate = new Date(data.dateTime);

    return eventRepository.createEvent({
        eventCode: data.eventCode,
        name: data.name,
        venue: data.venue,
        category: data.category,
        dateTime: eventDate,
        ticketPrice: data.ticketPrice,

        // Initially, all seats are available.
        availableSeats: data.totalSeats,
        totalSeats: data.totalSeats
    });
};



export const getEvents = async (
    search?: string,
    category?: string,
    date?: string
) => {
    return eventRepository.findAllEvents(search, category, date);
};



// Retrieve one event by its ID.
export const getEventById = async (id: string) => {
    return eventRepository.findEventById(id);
};

// Apply business rules before updating an event.
export const updateEvent = async (
    id: string,
    data: UpdateEventData
) => {
    // Find the existing event.
    const existingEvent = await eventRepository.findEventById(id);

    // Return null if the event does not exist.
    if (!existingEvent) {
        return null;
    }

    // Calculate how many seats have already been booked.
    const bookedSeats =
        existingEvent.totalSeats - existingEvent.availableSeats;

    // Calculate remaining seats using the new total capacity.
    const availableSeats = data.totalSeats - bookedSeats;

    // Prevent reducing event capacity below booked seats.
    if (data.totalSeats < bookedSeats) {
        throw new AppError(
            "TOTAL_SEATS_BELOW_BOOKED",
            "Total seats cannot be less than already booked seats"
        );
    }

    return eventRepository.updateEvent(id, {
        eventCode: data.eventCode,
        name: data.name,
        venue: data.venue,
        category: data.category,
        dateTime: new Date(data.dateTime),
        ticketPrice: data.ticketPrice,
        totalSeats: data.totalSeats,
        availableSeats
    });
};

// Apply business rules before deleting an event.
export const deleteEvent = async (id: string) => {
    // Check whether the event exists.
    const existingEvent = await eventRepository.findEventById(id);

    // Return null if the event does not exist.
    if (!existingEvent) {
        return null;
    }

    // Delete the existing event.
    return eventRepository.deleteEvent(id);
};