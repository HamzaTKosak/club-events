// Club Events API - MIS 457
// Week 5: our own server with Express (the data was in arrays).
// Week 6: the data is in PostgreSQL now. We use Prisma to read and write it,
// so the data is still there after the server restarts.
// Week 9: accounts (register, login with JWT) and protected write routes.
// Start it with: node --env-file=.env server.js (npm start does this)

const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const prisma = new PrismaClient();
const app = express();
const PORT = 3000;

// the secret for the tokens comes only from .env, never from the code
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to .env and start with npm start.");
  process.exit(1);
}

// the frontend runs on another port (Live Server), so we allow it with cors
app.use(cors());
// read JSON from the request body (req.body)
app.use(express.json());

// logger: show every request in the terminal
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// Week 9: the guard. Write routes need "Authorization: Bearer <token>".
// No token or a wrong / old token -> 401
function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please log in" });
  }
}

// true if the text is a real date, for example "2026-12-18"
function isValidDate(text) {
  return !Number.isNaN(new Date(text).getTime());
}

// ---------- Events ----------

// GET all events (with the name of the organizer: a JOIN with the users table)
app.get("/api/events", async (req, res) => {
  const events = await prisma.event.findMany({
    orderBy: { date: "asc" },
    include: { organizer: { select: { id: true, name: true } } }
  });
  res.json(events);
});

// GET one event
app.get("/api/events/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Event not found" });
  }
  const event = await prisma.event.findUnique({
    where: { id },
    include: { organizer: { select: { id: true, name: true } } }
  });
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }
  res.json(event);
});

// POST a new event (only when logged in)
app.post("/api/events", requireAuth, async (req, res) => {
  const { title, club, date, time, place, description } = req.body;
  if (!title || !date || !place) {
    return res.status(400).json({ error: "title, date and place are required" });
  }
  if (!isValidDate(date)) {
    return res.status(400).json({ error: "date is not valid, send it like 2026-12-18" });
  }
  const event = await prisma.event.create({
    data: {
      title,
      club: club ?? "",
      date: new Date(date),
      time: time ?? "",
      place,
      description: description ?? "",
      // the organizer is the logged-in user
      organizerId: req.user.userId
    }
  });
  res.status(201).json(event);
});

// PUT: update an event (only the fields we send, only the organizer)
app.put("/api/events/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Event not found" });
  }
  const found = await prisma.event.findUnique({ where: { id } });
  if (!found) {
    return res.status(404).json({ error: "Event not found" });
  }
  // logged in is not enough: it must be your event
  if (found.organizerId !== req.user.userId) {
    return res.status(403).json({ error: "Not your event" });
  }
  if (req.body.date && !isValidDate(req.body.date)) {
    return res.status(400).json({ error: "date is not valid, send it like 2026-12-18" });
  }

  const data = {};
  if (req.body.title) data.title = req.body.title;
  if (req.body.club !== undefined) data.club = req.body.club;
  if (req.body.date) data.date = new Date(req.body.date);
  if (req.body.time !== undefined) data.time = req.body.time;
  if (req.body.place) data.place = req.body.place;
  if (req.body.description !== undefined) data.description = req.body.description;

  const event = await prisma.event.update({ where: { id }, data });
  res.json(event);
});

// DELETE an event (only the organizer; its registrations are deleted too: onDelete: Cascade)
app.delete("/api/events/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Event not found" });
  }
  const found = await prisma.event.findUnique({ where: { id } });
  if (!found) {
    return res.status(404).json({ error: "Event not found" });
  }
  if (found.organizerId !== req.user.userId) {
    return res.status(403).json({ error: "Not your event" });
  }
  await prisma.event.delete({ where: { id } });
  res.status(204).end();
});

// ---------- Users ----------

// GET all users: only id and name (never the email or the password hash)
app.get("/api/users", async (req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true }
  });
  res.json(users);
});

// ---------- Accounts (Week 9) ----------

// POST register: save the user with a bcrypt hash of the password
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ error: "Name, email, password (8+)" });
  }
  if (!email.includes("@")) {
    return res.status(400).json({ error: "email is not valid" });
  }
  const used = await prisma.user.findUnique({ where: { email } });
  if (used && used.passwordHash !== "") {
    return res.status(400).json({ error: "Email already used" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  // a user from the old register form has no password yet: give it one
  const user = used
    ? await prisma.user.update({ where: { id: used.id }, data: { name, passwordHash } })
    : await prisma.user.create({ data: { name, email, passwordHash } });
  res.status(201).json({ id: user.id, name: user.name });
});

// POST login: check the password, then give a token for 2 hours
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing data" });
  }
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user && user.passwordHash !== "" &&
    await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    // the same message for a wrong email and a wrong password
    return res.status(401).json({ error: "Wrong email or password" });
  }
  const token = jwt.sign({ userId: user.id, name: user.name },
    process.env.JWT_SECRET, { expiresIn: "2h" });
  res.json({ token, name: user.name, userId: user.id });
});

// ---------- Registrations (the form on register.html) ----------

// GET all registrations (with the user name and the event title, no emails)
app.get("/api/registrations", async (req, res) => {
  const registrations = await prisma.registration.findMany({
    orderBy: { id: "asc" },
    include: {
      user: { select: { id: true, name: true } },
      event: { select: { id: true, title: true } }
    }
  });
  res.json(registrations);
});

// POST a new registration
app.post("/api/registrations", async (req, res) => {
  const { name, email, eventId, seats } = req.body;
  if (!name || !email || !eventId || !seats) {
    return res.status(400).json({ error: "name, email, eventId and seats are required" });
  }
  if (!email.includes("@")) {
    return res.status(400).json({ error: "email is not valid" });
  }
  const seatCount = Number(seats);
  if (!Number.isInteger(seatCount) || seatCount < 1 || seatCount > 5) {
    return res.status(400).json({ error: "seats must be a number from 1 to 5" });
  }
  const id = Number(eventId);
  const event = Number.isInteger(id) ? await prisma.event.findUnique({ where: { id } }) : null;
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }

  // find the user by email, or create a new user
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email }
  });

  // the same user can register for one event only once
  const already = await prisma.registration.findUnique({
    where: { userId_eventId: { userId: user.id, eventId: event.id } }
  });
  if (already) {
    return res.status(400).json({ error: "You are already registered for this event" });
  }

  const registration = await prisma.registration.create({
    data: { userId: user.id, eventId: event.id, seats: seatCount }
  });
  res.status(201).json(registration);
});

// ---------- Errors ----------

// a route that does not exist
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// a bug on the server or the database is not running: always JSON
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Something went wrong on the server" });
});

app.listen(PORT, () => {
  console.log(`Server on http://localhost:${PORT}`);
});
