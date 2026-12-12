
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




export const getEvents: RequestHandler = async (req, res, next) => {
    try {
        // Read optional filters from the URL.
        const search = req.query.search as string | undefined;
        const category = req.query.category as string | undefined;
        const date = req.query.date as string | undefined;

        // Retrieve events using all supplied filters.
        const events = await eventService.getEvents(
            search,
            category,
            date
        );

        return res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: events
        });
    } catch (error) {
        next(error);
    }
};