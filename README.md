# Club Events

Team project for **MIS 457 Web Based Application Programming** (Fall 2026).

A website where students can see student club events and register for them.

## Team

- Hamza Talha Koşak
- Enes Kaan Duran
- Bedirhan Bayır

## Files

- `index.html` - home page with the event list
- `register.html` - registration form
- `style.css` - all styles
- `app.js` - loads the events and makes the event cards
- `register.js` - form validation and sending the form
- `api/` - our Express API (Week 5), with PostgreSQL and Prisma (Week 6)
- `api/prisma/schema.prisma` - our database tables (Week 6)
- `api/prisma/seed.js` - sample data (Week 6)
- `docs/er-diagram.png` - ER diagram of the database (Week 6)
- `postman/` - Postman collection with all API requests (Week 5)
- `events-web/` - the React app (Week 8)

## How to run

You need **Node.js** and **PostgreSQL** (user `postgres`, password `dev`, port `5432`).

1. Start PostgreSQL (installer: it runs as a service; Docker: `docker start mis457-db`).

2. Make the `.env` file: copy `api/.env.example` and name the copy `api/.env`.
   If your PostgreSQL password is not `dev`, change it in the file.
   The `.env` file is in `.gitignore`, so it is never pushed to GitHub.

3. Install, create the tables, add the sample data and start the API:

   ```
   cd api
   npm install
   npx prisma migrate dev
   npx prisma db seed
   npm start
   ```

   The terminal shows `Server on http://localhost:3000`.

4. Open `index.html` with Live Server.

5. The React app (Week 8), in a second terminal. Copy `events-web/.env.example` and name the copy `events-web/.env`, then:

   ```
   cd events-web
   npm install
   npm run dev
   ```

   Open `http://localhost:5173`.

To see the data in the browser: `npx prisma studio` (in the `api` folder).

## Week 3: JavaScript and the DOM

- `register.js` checks the form and shows a clear error message under each field
- The event cards are made with JavaScript from an array

## Week 4: Fetch and async/await

- The event data was moved from the HTML into a JSON file
- `app.js` loads it with `fetch` and `async/await`
- The page shows four states: **loading**, **success**, **empty** and **error**
- Live search by event or club name

## Week 5: Node.js, Express and REST API

In Week 5 the data was in arrays in `api/server.js`, so it was gone after a restart. In Week 6 we moved it to PostgreSQL.

| Method | URL | Meaning | Success | Errors |
|--------|-----|---------|---------|--------|
| GET | `/api/events` | List all events | 200 | - |
| GET | `/api/events/:id` | One event | 200 | 404 |
| POST | `/api/events` | Create an event | 201 | 400 |
| PUT | `/api/events/:id` | Update an event | 200 | 404 |
| DELETE | `/api/events/:id` | Delete an event | 204 | 404 |
| GET | `/api/registrations` | List all registrations | 200 | - |
| POST | `/api/registrations` | Register for an event (the form) | 201 | 400, 404 |
| GET | `/api/users` | List all users (Week 6) | 200 | - |

- The frontend uses the API now, not `data.json`: `app.js` loads the events and `register.js` sends the form with `POST`
- Errors always have the same format: `{ "error": "message" }`
- Postman: Import `postman/club-events.postman_collection.json`

## Week 6: PostgreSQL and Prisma

The API does not use arrays any more. All data is in a **PostgreSQL** database, and the routes use **Prisma** (`findMany`, `findUnique`, `create`, `update`, `delete`). The data is still there after the server restarts.

### Database (ER diagram)

![ER diagram](docs/er-diagram.png)

| Table | Columns | Rules |
|-------|---------|-------|
| `User` | id, name, email | `id` is the primary key, `email` is unique |
| `Event` | id, title, club, date, time, place, description, organizerId | `organizerId` is a foreign key to `User` (optional) |
| `Registration` | id, userId, eventId, seats, createdAt | foreign keys to `User` and `Event`; one user can register for one event only once |

- **One-to-many:** one user organizes many events. The foreign key is on the "many" side: `Event.organizerId`.
- **Many-to-many:** many users register for many events. This needs a join table: `Registration`.
- When an event is deleted, its registrations are deleted too (`onDelete: Cascade`).

### What changed

- `api/prisma/schema.prisma` - the models `User`, `Event` and `Registration`
- `api/prisma/migrations/` - the SQL that makes the tables (made by `npx prisma migrate dev --name init`)
- `api/prisma/seed.js` - 3 users, 6 events and 1 registration. You can run it again: it does not add the same rows two times.
- `api/server.js` - every route uses Prisma. `GET /api/events` also sends the organizer name (a JOIN with the users table).
- The registration form now saves a user (found by email, or created) and a registration in the database. Registering two times for the same event gives `400`.
- A wrong date gives `400`. A server or database problem gives `500` with `{ "error": "..." }`.
- `app.js` and `register.js` - the date now comes like `2026-12-02T00:00:00.000Z`, so we show only the day part.
- Prisma writes safe SQL with parameters, so the API is safe from SQL injection.

## Week 8: React single-page app

`events-web/` is a React app (Vite + React Router). It uses our Express API from Week 6, so the data comes from PostgreSQL.

| Page | URL | What it does |
|------|-----|--------------|
| List | `/` | All events, with loading, error and empty states |
| Detail | `/events/:id` | One event, with Edit and Delete buttons |
| New | `/new` | Form to create an event (POST) |
| Edit | `/events/:id/edit` | The form loads the event and saves the changes (PUT) |

- All fetch calls are in `events-web/src/services/api.js`: `getEvents`, `getEvent`, `createEvent`, `updateEvent`, `deleteEvent`
- No mock data: every page gets its data from the API
- The forms show the error message from the API, for example `title, date and place are required`
- The address of the API is in `events-web/.env` (`VITE_API_URL`)

## Lighthouse Accessibility (Week 2)

Home page:

![Lighthouse home page](docs/lighthouse-home.png)

Register page:

![Lighthouse register page](docs/lighthouse-register.png)
