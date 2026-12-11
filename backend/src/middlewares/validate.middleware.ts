
import { RequestHandler } from "express";
import { ZodTypeAny } from "zod";

// Accept a Zod schema and validate the incoming request body.
const validate = (schema: ZodTypeAny): RequestHandler => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        // If validation fails, stop the request here.
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed"
            });
        }

        // If validation succeeds, continue to the next middleware.
        next();
    };
};

export default validate;
