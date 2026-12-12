import { Router } from "express";

import { createBooking, getMyBookings, getBookingById, cancelBooking } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

import authenticate from "../../middlewares/auth.middleware";
import validate from "../../middlewares/validate.middleware";

const router = Router();

router.get(
    "/",
    authenticate,
    getMyBookings
);


router.get("/:id", authenticate, getBookingById);

router.patch("/:id/cancel", authenticate, cancelBooking);

// Only authenticated users can book tickets.
router.post(
    "/",
    authenticate,
    validate(createBookingSchema),
    createBooking
);

export default router;