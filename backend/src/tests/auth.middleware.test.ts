
import express from "express";
import request from "supertest";
import authenticate from "../middlewares/auth.middleware";
import jwt from "jsonwebtoken";

// Create a small Express application for testing authentication.
const app = express();

// This route should only be accessible to authenticated users.
app.get("/protected", authenticate, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Access granted",
        user: req.user
    });
});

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
