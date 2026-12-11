
import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(1),
    email: z.string().email()
});
