
import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(2),
    email: z.string().email()
});
