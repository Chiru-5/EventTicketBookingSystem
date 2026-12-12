import request from "supertest";
import type { Application } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../config/database";

function loadFreshApp(): Application {
  let freshApp: Application;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    freshApp = require("../app").default as Application;
  });
  return freshApp!;
}

describe("Authentication rate limiting", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe("POST /api/auth/login", () => {
    it("allows up to 20 failed login attempts and returns standard rate-limit headers", async () => {
      const app = loadFreshApp();
      let lastResponse: request.Response | undefined;

      for (let i = 0; i < 20; i += 1) {
        lastResponse = await request(app)
          .post("/api/auth/login")
          .send({ email: "invalid-email", password: "" });
        expect(lastResponse.status).not.toBe(429);
      }

      expect(lastResponse?.headers["ratelimit-limit"]).toBe("20");
      expect(lastResponse?.headers["x-ratelimit-limit"]).toBeUndefined();
    });

    it("returns HTTP 429 with the exact JSON envelope on the 21st failed login attempt", async () => {
      const app = loadFreshApp();

      for (let i = 0; i < 20; i += 1) {
        await request(app)
          .post("/api/auth/login")
          .send({ email: "invalid-email", password: "" });
      }

      const blocked = await request(app)
        .post("/api/auth/login")
        .send({ email: "invalid-email", password: "" });

      expect(blocked.status).toBe(429);
      expect(blocked.body).toEqual({
        success: false,
        message: "Too many login attempts. Please try again later.",
      });
      expect(blocked.headers["ratelimit-remaining"]).toBe("0");
      expect(blocked.headers["x-ratelimit-limit"]).toBeUndefined();
    });

    it("does not count successful login attempts toward the 20 failed-attempt limit", async () => {
      const app = loadFreshApp();
      const email = `ratelimit-${Date.now()}@test.com`;
      const password = "StrongPassword123!";
      const passwordHash = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: { name: "Rate Limit User", email, passwordHash },
      });

      try {
        for (let i = 0; i < 2; i += 1) {
          const ok = await request(app)
            .post("/api/auth/login")
            .send({ email, password });
          expect(ok.status).toBe(200);
        }

        const firstFail = await request(app)
          .post("/api/auth/login")
          .send({ email: "invalid-email", password: "" });

        expect(firstFail.headers["ratelimit-remaining"]).toBe("19");
      } finally {
        await prisma.user.delete({ where: { id: user.id } });
      }
    });
  });

  describe("POST /api/auth/register", () => {
    it("allows up to 30 registration attempts and returns standard rate-limit headers", async () => {
      const app = loadFreshApp();
      let lastResponse: request.Response | undefined;

      for (let i = 0; i < 30; i += 1) {
        lastResponse = await request(app).post("/api/auth/register").send({});
        expect(lastResponse.status).not.toBe(429);
      }

      expect(lastResponse?.headers["ratelimit-limit"]).toBe("30");
      expect(lastResponse?.headers["x-ratelimit-limit"]).toBeUndefined();
    });

    it("returns HTTP 429 with the exact JSON envelope on the 31st registration attempt", async () => {
      const app = loadFreshApp();

      for (let i = 0; i < 30; i += 1) {
        await request(app).post("/api/auth/register").send({});
      }

      const blocked = await request(app).post("/api/auth/register").send({});

      expect(blocked.status).toBe(429);
      expect(blocked.body).toEqual({
        success: false,
        message: "Too many registration attempts. Please try again later.",
      });
      expect(blocked.headers["ratelimit-remaining"]).toBe("0");
      expect(blocked.headers["x-ratelimit-limit"]).toBeUndefined();
    });
  });
});
