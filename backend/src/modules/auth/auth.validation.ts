
import { z } from "zod";

// Define the validation rules for registration.
export const registerSchema = z.object({
    email: z.string().email()
});
