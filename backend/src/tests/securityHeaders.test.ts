import request from "supertest";
import app from "../app";

describe("Helmet security headers", () => {
  const originalCorsOrigin = process.env.CORS_ORIGIN;

  beforeAll(() => {
    process.env.CORS_ORIGIN = "http://localhost:5173";
  });

  afterAll(() => {
    if (originalCorsOrigin === undefined) {
      delete process.env.CORS_ORIGIN;
    } else {
      process.env.CORS_ORIGIN = originalCorsOrigin;
    }
  });

  it("sets X-Content-Type-Options to nosniff on GET /api/health", async () => {
    const response = await request(app).get("/api/health");

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("sets X-Frame-Options to SAMEORIGIN on GET /api/health", async () => {
    const response = await request(app).get("/api/health");

    expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN");
  });

  it("removes the X-Powered-By header on GET /api/health", async () => {
    const response = await request(app).get("/api/health");

    expect(response.headers["x-powered-by"]).toBeUndefined();
  });

  it("preserves exact Access-Control-Allow-Origin for an allowed origin", async () => {
    const response = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");

    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173"
    );
  });

  it("returns HTTP 200 with the existing health response body", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Event Ticket Booking API is running!",
    });
  });
});
