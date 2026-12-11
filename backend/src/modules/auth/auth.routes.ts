
import { Router } from "express";
import { register } from "./auth.controller";
import validate from "../../middlewares/validate.middleware";
import { registerSchema } from "./auth.validation";

const router = Router();

// Validate the request before calling the controller.
router.post("/register", validate(registerSchema), register);

export default router;
