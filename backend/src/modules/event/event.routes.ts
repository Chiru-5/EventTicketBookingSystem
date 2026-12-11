
import { Router } from "express";
import { Role } from "@prisma/client";

import { createEvent, getEvents } from "./event.controller";
import { createEventSchema } from "./event.validation";

import authenticate from "../../middlewares/auth.middleware";
import authorize from "../../middlewares/authorize.middleware";
import validate from "../../middlewares/validate.middleware";

const router = Router();

// Only authenticated ADMIN users can create events.
router.post(
    "/",
    authenticate,
    authorize(Role.ADMIN),
    validate(createEventSchema),
    createEvent
);

// Both USER and ADMIN can retrieve events.
router.get(
    "/",
    authenticate,
    getEvents
);

export default router;
