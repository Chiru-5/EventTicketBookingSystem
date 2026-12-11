
import request from "supertest";
import app from "../app";

// Group related tests for the health-check API.
describe("GET /api/health", () => {

    // Verify that the API responds successfully.
    it("should return HTTP status 200", async () => {
        const response = await request(app)
            .get("/api/health");

        expect(response.status).toBe(200);
    });

    // Verify that the API returns the expected response.
    it("should return a success message", async () => {
        const response = await request(app)
            .get("/api/health");

        expect(response.body).toEqual({
            success: true,
            message: "Event Ticket Booking API is running!"
        });
    });

});
