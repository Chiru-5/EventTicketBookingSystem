
import { Router } from "express";
import { register } from "./auth.controller";

// Create a router for authentication-related endpoints.
const router = Router();

// Register a new user.
router.post("/register", register);

export default router;
