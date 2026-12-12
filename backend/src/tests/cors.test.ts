import request from "supertest";
import type { Application } from "express";

describe("CORS origin allowlist", () => {
  const originalCorsOrigin = process.env.CORS_ORIGIN;
  let app: Application;

  beforeAll(() => {
    process.env.CORS_ORIGIN = "http://localhost:5173,http://127.0.0.1:4174";
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    app = require("../app").default as Application;
  });

  afterAll(() => {
    if (originalCorsOrigin === undefined) {
      delete process.env.CORS_ORIGIN;
    } else {
      process.env.CORS_ORIGIN = originalCorsOrigin;
    }
    jest.resetModules();
  });

  it("allows a configured frontend origin and echoes it back", async () => {
    const response = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");

    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173"
    );
  });

  it("does not expose Access-Control-Allow-Origin to an untrusted origin", async () => {
    const response = await request(app)
      .get("/api/health")
      .set("Origin", "https://untrusted.example");

    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("continues to support requests without an Origin header", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Event Ticket Booking API is running!",
    });
  });

  it("allows preflight OPTIONS requests for authenticated API headers from an allowed origin", async () => {
    const response = await request(app)
      .options("/api/events")
      .set("Origin", "http://127.0.0.1:4174")
      .set("Access-Control-Request-Method", "GET")
      .set("Access-Control-Request-Headers", "Authorization, Content-Type");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://127.0.0.1:4174"
    );
    expect(response.headers["access-control-allow-methods"]).toMatch(/GET/i);
    const allowHeaders = String(
      response.headers["access-control-allow-headers"] ?? ""
    ).toLowerCase();
    expect(allowHeaders).toContain("authorization");
    expect(allowHeaders).toContain("content-type");
  });
});
