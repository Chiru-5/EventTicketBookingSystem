import { Router } from "express";

import { createBooking } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

import authenticate from "../../middlewares/auth.middleware";
import validate from "../../middlewares/validate.middleware";

const router = Router();

// Only authenticated users can book tickets.
router.post(
    "/",
    authenticate,
    validate(createBookingSchema),
    createBooking
);

export default router;