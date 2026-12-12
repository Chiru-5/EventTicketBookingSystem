import express from "express";
import request from "supertest";
import {
  createLoginLimiter,
  createRegisterLimiter,
} from "../middlewares/rateLimit.middleware";

describe("Authentication rate limiters", () => {
  describe("loginLimiter", () => {
    it("allows failed login requests within the configured limit and returns standard headers", async () => {
      const app = express();
      app.post("/login", createLoginLimiter({ max: 2 }), (_req, res) => {
        res.status(401).json({ success: false, message: "Invalid credentials" });
      });

      const first = await request(app).post("/login");
      const second = await request(app).post("/login");

      expect(first.status).toBe(401);
      expect(second.status).toBe(401);
      expect(first.headers["ratelimit-limit"]).toBe("2");
      expect(first.headers["x-ratelimit-limit"]).toBeUndefined();
    });

    it("returns HTTP 429 with the exact JSON envelope when failed login attempts exceed the limit", async () => {
      const app = express();
      app.post("/login", createLoginLimiter({ max: 2 }), (_req, res) => {
        res.status(401).json({ success: false, message: "Invalid credentials" });
      });

      await request(app).post("/login");
      await request(app).post("/login");
      const blocked = await request(app).post("/login");

      expect(blocked.status).toBe(429);
      expect(blocked.body).toEqual({
        success: false,
        message: "Too many login attempts. Please try again later.",
      });
      expect(blocked.headers["ratelimit-remaining"]).toBe("0");
      expect(blocked.headers["x-ratelimit-limit"]).toBeUndefined();
    });

    it("does not count successful login attempts toward the failed-attempt limit", async () => {
      const app = express();
      app.use(express.json());
      app.post("/login", createLoginLimiter({ max: 2 }), (req, res) => {
        if (req.body.ok) {
          return res.status(200).json({ success: true });
        }
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      });

      const ok1 = await request(app).post("/login").send({ ok: true });
      const ok2 = await request(app).post("/login").send({ ok: true });
      const ok3 = await request(app).post("/login").send({ ok: true });
      const fail1 = await request(app).post("/login").send({ ok: false });
      const fail2 = await request(app).post("/login").send({ ok: false });
      const blocked = await request(app).post("/login").send({ ok: false });

      expect(ok1.status).toBe(200);
      expect(ok2.status).toBe(200);
      expect(ok3.status).toBe(200);
      expect(fail1.status).toBe(401);
      expect(fail2.status).toBe(401);
      expect(blocked.status).toBe(429);
    });
  });

  describe("registerLimiter", () => {
    it("allows registration requests within the configured limit and returns standard headers", async () => {
      const app = express();
      app.post("/register", createRegisterLimiter({ max: 2 }), (_req, res) => {
        res.status(201).json({ success: true });
      });

      const first = await request(app).post("/register");
      const second = await request(app).post("/register");

      expect(first.status).toBe(201);
      expect(second.status).toBe(201);
      expect(first.headers["ratelimit-limit"]).toBe("2");
      expect(first.headers["x-ratelimit-limit"]).toBeUndefined();
    });

    it("returns HTTP 429 with the exact JSON envelope when registration attempts exceed the limit", async () => {
      const app = express();
      app.post("/register", createRegisterLimiter({ max: 2 }), (_req, res) => {
        res.status(201).json({ success: true });
      });

      await request(app).post("/register");
      await request(app).post("/register");
      const blocked = await request(app).post("/register");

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
