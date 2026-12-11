
import express from "express";
import request from "supertest";
import authenticate from "../middlewares/auth.middleware";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import authorize from "../middlewares/authorize.middleware";

// Create a small Express application for testing authentication.
const app = express();

// Protected route for testing authentication.
app.get("/protected", authenticate, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Access granted",
        user: req.user
    });
});

// Admin route requiring authentication and ADMIN role.
app.get(
    "/admin",
    authenticate,
    authorize(Role.ADMIN),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Admin access granted"
        });
    }
);

// Admin route without authentication middleware.
// This allows us to test the missing req.user condition directly.
app.get(
    "/admin-without-auth",
    authorize(Role.ADMIN),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Admin access granted"
        });
    }
);

// Authentication middleware tests.
describe("Authentication Middleware", () => {

    it("should reject requests without an authentication token", async () => {
        const response = await request(app)
            .get("/protected");

        expect(response.status).toBe(401);

        expect(response.body).toEqual({
            success: false,
            message: "Authentication required"
        });
    });

    it("should reject requests with an invalid authentication token", async () => {
        const response = await request(app)
            .get("/protected")
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);

        expect(response.body).toEqual({
            success: false,
            message: "Invalid or expired token"
        });
    });

    it("should reject expired authentication tokens", async () => {
        const token = jwt.sign(
            {
                userId: "test-user-id",
                role: "USER"
            },
            process.env.JWT_SECRET!,
            { expiresIn: "-1s" }
        );

        const response = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(401);

        expect(response.body).toEqual({
            success: false,
            message: "Invalid or expired token"
        });
    });

    it("should allow requests with a valid token and attach user information", async () => {
        const token = jwt.sign(
            {
                userId: "test-user-id",
                role: "USER"
            },
            process.env.JWT_SECRET!,
            { expiresIn: "1h" }
        );

        const response = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            message: "Access granted",
            user: {
                userId: "test-user-id",
                role: "USER"
            }
        });
    });
});

// Authorization middleware tests.
describe("Authorization Middleware", () => {

    it("should reject USER role from accessing admin routes", async () => {
        const token = jwt.sign(
            {
                userId: "test-user-id",
                role: Role.USER
            },
            process.env.JWT_SECRET!,
            { expiresIn: "1h" }
        );

        const response = await request(app)
            .get("/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(403);

        expect(response.body).toEqual({
            success: false,
            message: "Access forbidden"
        });
    });

    it("should allow ADMIN role to access admin routes", async () => {
        const token = jwt.sign(
            {
                userId: "admin-user-id",
                role: Role.ADMIN
            },
            process.env.JWT_SECRET!,
            { expiresIn: "1h" }
        );

        const response = await request(app)
            .get("/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            message: "Admin access granted"
        });
    });

    it("should reject unauthenticated requests to admin routes", async () => {
        const response = await request(app)
            .get("/admin");

        expect(response.status).toBe(401);

        expect(response.body).toEqual({
            success: false,
            message: "Authentication required"
        });
    });

    it("should reject requests when user information is missing", async () => {
        const response = await request(app)
            .get("/admin-without-auth");

        expect(response.status).toBe(403);

        expect(response.body).toEqual({
            success: false,
            message: "Access forbidden"
        });
    });
});
