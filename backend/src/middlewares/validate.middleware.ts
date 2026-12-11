
import { RequestHandler } from "express";
import { ZodTypeAny } from "zod";

// Accept a Zod schema and validate the incoming request body.
const validate = (schema: ZodTypeAny): RequestHandler => {
    return (req, res, next) => {

        // Validate the incoming request body using the provided schema.
        const result = schema.safeParse(req.body);

        // If validation fails, stop the request here.
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed"
            });
        }

        // Replace the original request body with validated data.
        // This also applies transformations such as trimming whitespace.
        req.body = result.data;

        // If validation succeeds, continue to the next middleware.
        next();
    };
};

export default validate;
