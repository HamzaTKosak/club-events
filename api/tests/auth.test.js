// API tests for accounts and personal data (Week 9 code)
import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { PrismaClient } from "@prisma/client";
import app from "../app.js";

const prisma = new PrismaClient();
const email = `auth${Date.now()}@test.com`;
const password = "test12345";

afterAll(() => prisma.$disconnect());

describe("POST /api/auth/register", () => {
  it("creates an account (201)", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "Tester", email, password });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe("Tester");
  });

  it("saves the password only as a bcrypt hash", async () => {
    const user = await prisma.user.findUnique({ where: { email } });
    expect(user.passwordHash).not.toBe(password);
    expect(user.passwordHash.startsWith("$2")).toBe(true);
  });

  it("refuses the same email again (400)", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "Tester", email, password });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Email already used");
  });

  it("refuses a short password (400)", async () => {
    const res = await request(app).post("/api/auth/register")
      .send({ name: "Tester", email: "short@test.com", password: "123" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  it("gives a token for the right password (200)", async () => {
    const res = await request(app).post("/api/auth/login").send({ email, password });
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe("string");
  });

  it("refuses a wrong password (401)", async () => {
    const res = await request(app).post("/api/auth/login").send({ email, password: "wrong-password" });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Wrong email or password");
  });
});

describe("GET /api/users", () => {
  it("never shows emails or password hashes", async () => {
    const res = await request(app).get("/api/users");
    expect(res.status).toBe(200);
    for (const user of res.body) {
      expect(Object.keys(user)).toEqual(["id", "name"]);
    }
  });
});
