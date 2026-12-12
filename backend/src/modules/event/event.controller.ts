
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
        // Read validated optional filters prepared by validateQuery middleware.
        const { search, category, date } = (res.locals.validatedQuery ?? {}) as {
            search?: string;
            category?: string;
            date?: string;
        };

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




export const getEventById: RequestHandler = async (req, res, next) => {
    try {
        const id = req.params.id;

        // Ensure the ID is a single string.
        if (typeof id !== "string") {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const event = await eventService.getEventById(id);

        // Return 404 if the event does not exist.
        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: event
        });
    } catch (error) {
        next(error);
    }
};


// Handle requests to update an existing event.
export const updateEvent: RequestHandler = async (req, res, next) => {
    try {
        const id = req.params.id;

        // Ensure the ID is a single string.
        if (typeof id !== "string") {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Pass the event ID and validated data to the service.
        const event = await eventService.updateEvent(id, req.body);

        // Return 404 if the event does not exist.
        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: event
        });
    } catch (error) {
        next(error);
    }
};

// Handle requests to delete an existing event.
export const deleteEvent: RequestHandler = async (req, res, next) => {
    try {
        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const event = await eventService.deleteEvent(id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};