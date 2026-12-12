
import * as eventRepository from "./event.repository";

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

