
import { Router } from "express";
import { register, login } from "./auth.controller";
import validate from "../../middlewares/validate.middleware";
import { loginLimiter, registerLimiter } from "../../middlewares/rateLimit.middleware";
import { registerSchema, loginSchema } from "./auth.validation";

const router = Router();

// Validate registration data before calling the controller.
router.post("/register", registerLimiter, validate(registerSchema), register);

// Validate login data before calling the controller.
router.post("/login", loginLimiter, validate(loginSchema), login);

export default router;
