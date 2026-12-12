
import { Router } from "express";
import { Role } from "@prisma/client";

import {
    createEvent,
    getEvents,
    getEventById,
    updateEvent,
    deleteEvent
} from "./event.controller";

import { createEventSchema, getEventsQuerySchema } from "./event.validation";

import authenticate from "../../middlewares/auth.middleware";
import authorize from "../../middlewares/authorize.middleware";
import validate, { validateQuery } from "../../middlewares/validate.middleware";

const router = Router();

// Both USER and ADMIN can retrieve all events.
router.get(
    "/",
    authenticate,
    validateQuery(getEventsQuerySchema),
    getEvents
);

// Both USER and ADMIN can retrieve a single event by ID.
router.get(
    "/:id",
    authenticate,
    getEventById
);

// Only authenticated ADMIN users can create events.
router.post(
    "/",
    authenticate,
    authorize(Role.ADMIN),
    validate(createEventSchema),
    createEvent
);


// Only authenticated ADMIN users can update events.
router.put(
    "/:id",
    authenticate,
    authorize(Role.ADMIN),
    validate(createEventSchema),
    updateEvent
);

router.delete(
    "/:id",
    authenticate,
    authorize(Role.ADMIN),
    deleteEvent
);

export default router;
