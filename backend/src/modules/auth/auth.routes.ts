
import { Router } from "express";
import { register, login } from "./auth.controller";
import validate from "../../middlewares/validate.middleware";
import { registerSchema, loginSchema } from "./auth.validation";

const router = Router();

// Validate registration data before calling the controller.
router.post("/register", validate(registerSchema), register);

// Validate login data before calling the controller.
router.post("/login", validate(loginSchema), login);

export default router;
