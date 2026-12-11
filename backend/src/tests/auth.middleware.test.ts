
import express from "express";
import request from "supertest";
import authenticate from "../middlewares/auth.middleware";

// Create a small Express application for testing authentication.
const app = express();

// This route should only be accessible to authenticated users.
app.get("/protected", authenticate, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Access granted"
    });
});

describe("Authentication Middleware", () => {
    it("should reject requests without an authentication token", async () => {
        const response = await request(app)
            .get("/protected");

        // Requests without a token should be rejected.
        expect(response.status).toBe(401);

        expect(response.body).toEqual({
            success: false,
            message: "Authentication required"
        });
    });
});
