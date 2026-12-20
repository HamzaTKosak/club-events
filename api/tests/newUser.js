// Helper for the tests: register a new user and log in.
// Returns { token, userId }
import request from "supertest";
import app from "../app.js";

let count = 0;

export async function newUser() {
  count++;
  // a new email every time, so register always works
  const email = `t${Date.now()}-${count}@test.com`;
  const password = "test12345";

  await request(app).post("/api/auth/register").send({ name: "Tester", email, password });
  const res = await request(app).post("/api/auth/login").send({ email, password });

  return { token: res.body.token, userId: res.body.userId };
}
