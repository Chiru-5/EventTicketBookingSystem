
import { RequestHandler } from "express";
import { Role } from "@prisma/client";

// Accept the roles that are allowed to access a route.
const authorize = (...allowedRoles: Role[]): RequestHandler => {
    return (req, res, next) => {

        // Check whether the authenticated user has an allowed role.
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access forbidden"
            });
        }

        // The user has permission, so continue to the route.
        next();
    };
};

export default authorize;
