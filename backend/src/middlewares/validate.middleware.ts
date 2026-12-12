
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

// Validate incoming query parameters without mutating Express 5's getter-based req.query.
export const validateQuery = (schema: ZodTypeAny): RequestHandler => {
    return (req, res, next) => {
        const result = schema.safeParse(req.query);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed"
            });
        }

        res.locals.validatedQuery = result.data;
        next();
    };
};

export default validate;
