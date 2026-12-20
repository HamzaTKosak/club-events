// API tests: send requests to the app with Supertest (like Postman, but in code).
// They use the test database events_test, see vitest.config.mjs.
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import request from "supertest";
import app from "../app.js";
import { newUser } from "./newUser.js";

const good = { title: "Test event", date: "2026-12-30", place: "Computer Lab 1" };

let user; // makes the events
let otherUser; // another logged-in user

beforeAll(async () => {
  user = await newUser();
  otherUser = await newUser();
});

describe("GET /api/events", () => {
  it("returns a list", async () => {
    const res = await request(app).get("/api/events");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("returns 404 for a missing event", async () => {
    const res = await request(app).get("/api/events/999999");
    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Event not found");
  });
});

describe("POST /api/events", () => {
  it("needs a token (401)", async () => {
    const res = await request(app).post("/api/events").send(good);
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Please log in");
  });

  it("refuses a wrong token (401)", async () => {
    const res = await request(app).post("/api/events")
      .set("Authorization", "Bearer not-a-real-token").send(good);
    expect(res.status).toBe(401);
  });

  it("refuses an event without a title (400)", async () => {
    const res = await request(app).post("/api/events")
      .set("Authorization", "Bearer " + user.token).send({ ...good, title: "" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Title is required");
  });

  it("creates an event, the organizer is the logged-in user (201)", async () => {
    const res = await request(app).post("/api/events")
      .set("Authorization", "Bearer " + user.token).send(good);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Test event");
    expect(res.body.organizerId).toBe(user.userId);
  });
});

describe("PUT and DELETE /api/events/:id", () => {
  let eventId;

  // every test gets its own new event
  beforeEach(async () => {
    const res = await request(app).post("/api/events")
      .set("Authorization", "Bearer " + user.token).send(good);
    eventId = res.body.id;
  });

  it("lets the organizer change the event (200)", async () => {
    const res = await request(app).put("/api/events/" + eventId)
      .set("Authorization", "Bearer " + user.token).send({ title: "New title" });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("New title");
  });

  it("refuses another user's change (403)", async () => {
    const res = await request(app).put("/api/events/" + eventId)
      .set("Authorization", "Bearer " + otherUser.token).send({ title: "Hacked" });
    expect(res.status).toBe(403);

    // the event is still the same
    const event = await request(app).get("/api/events/" + eventId);
    expect(event.body.title).toBe("Test event");
  });

  it("needs a token to delete (401)", async () => {
    const res = await request(app).delete("/api/events/" + eventId);
    expect(res.status).toBe(401);
  });

  it("refuses another user's delete (403)", async () => {
    const res = await request(app).delete("/api/events/" + eventId)
      .set("Authorization", "Bearer " + otherUser.token);
    expect(res.status).toBe(403);
  });

  it("returns 404 when the event to delete is missing", async () => {
    const res = await request(app).delete("/api/events/999999")
      .set("Authorization", "Bearer " + user.token);
    expect(res.status).toBe(404);
  });

  it("deletes my own event (204), then GET is 404", async () => {
    const res = await request(app).delete("/api/events/" + eventId)
      .set("Authorization", "Bearer " + user.token);
    expect(res.status).toBe(204);

    const event = await request(app).get("/api/events/" + eventId);
    expect(event.status).toBe(404);
  });
});
