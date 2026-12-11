
import { RequestHandler } from "express";
import * as eventService from "./event.service";

// Handle requests to create a new event.
export const createEvent: RequestHandler = async (req, res, next) => {
    try {
        // Pass validated request data to the service layer.
        const event = await eventService.createEvent(req.body);

        // Return the newly created event.
        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: event
        });
    } catch (error) {
        // Forward errors to the global error-handling middleware.
        next(error);
    }
};



// Handle requests to retrieve all events.
export const getEvents: RequestHandler = async (req, res, next) => {
    try {
        // Retrieve events through the service layer.
        const search = req.query.search as string | undefined;

        const events = await eventService.getEvents(search);

        // Return the retrieved events.
        return res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: events
        });
    } catch (error) {
        // Forward errors to the global error handler.
        next(error);
    }
};