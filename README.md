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
- `api/app.js` - the app and all routes, `api/server.js` - starts it (Week 10)
- `api/tests/` - the tests (Week 10)
- `api/prisma/schema.prisma` - our database tables (Week 6)
- `api/prisma/seed.js` - sample data (Week 6)
- `docs/er-diagram.png` - ER diagram of the database (Week 6)
- `postman/` - Postman collection with all API requests (Week 5)
- `events-web/` - the React app (Week 8)

## How to run the app

You need **Node.js 20.6 or newer** and **PostgreSQL** (user `postgres`, password `dev`, port `5432`).

1. Start PostgreSQL (installer: it runs as a service; Docker: `docker start mis457-db`).

2. Make the `.env` file: copy `api/.env.example` and name the copy `api/.env`.
   If your PostgreSQL password is not `dev`, change it in the file.
   Write your own long random text for `JWT_SECRET` (Week 9).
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

## How to run the tests

The tests use their own database `events_test`, so the real data stays safe. PostgreSQL must be running.

1. Copy `api/.env.test.example` and name the copy `api/.env.test`.
   If your PostgreSQL password is not `dev`, change it there and in `api/vitest.config.mjs`.

2. In the `api` folder (after `npm install`), create the test database. You need this only the first time:

   ```
   npm run test:db
   ```

3. Run the tests:

   ```
   npm test
   ```

   All 26 tests are green. Press `q` to stop.

4. Check the types and the code of the React app, in the `events-web` folder. Both show no errors:

   ```
   npx tsc --noEmit
   npm run lint
   ```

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
| POST | `/api/events` | Create an event (login) | 201 | 400, 401 |
| PUT | `/api/events/:id` | Update an event (only the organizer) | 200 | 401, 403, 404 |
| DELETE | `/api/events/:id` | Delete an event (only the organizer) | 204 | 401, 403, 404 |
| GET | `/api/registrations` | List all registrations | 200 | - |
| POST | `/api/registrations` | Register for an event (the form) | 201 | 400, 404 |
| GET | `/api/users` | List all users, only id and name (Week 6) | 200 | - |
| POST | `/api/auth/register` | Create an account (Week 9) | 201 | 400 |
| POST | `/api/auth/login` | Log in, get a token (Week 9) | 200 | 400, 401 |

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
- `api/server.js` (the routes are in `api/app.js` since Week 10) - every route uses Prisma. `GET /api/events` also sends the organizer name (a JOIN with the users table).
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

- All fetch calls are in `events-web/src/services/api.ts` (it was `api.js` until Week 10): `getEvents`, `getEvent`, `createEvent`, `updateEvent`, `deleteEvent`
- No mock data: every page gets its data from the API
- The forms show the error message from the API, for example `Title is required`
- The address of the API is in `events-web/.env` (`VITE_API_URL`)

## Week 9: Login and web security

- **Accounts:** sign up (`/register`), log in (`/login`) and log out (button in the menu). The API routes are `POST /api/auth/register` and `POST /api/auth/login`. Login gives a JWT that works for 2 hours.
- **Passwords:** saved only as a bcrypt hash (`User.passwordHash`, new migration `add_password`). The API never sends an email or a password hash.
- **Protected routes:** `POST`, `PUT` and `DELETE /api/events` need the header `Authorization: Bearer <token>`, otherwise `401 Please log in`. Only the organizer of an event can change or delete it, otherwise `403 Not your event`. A new event gets the logged-in user as organizer.
- **React:** `/new` and `/events/:id/edit` are only for logged-in users. Only the organizer sees the Edit and Delete buttons, and the API checks it again.
- **Secrets:** `JWT_SECRET` is only in `api/.env`. No `.env` file is on GitHub, only `.env.example`.
- **XSS:** no `innerHTML`. React shows user text with `{ }`, and `app.js` uses `textContent`.
- **Privacy:** the `/privacy` page is our privacy notice (KVKK): what data we keep, why and for how long.
- **Sample accounts** (after `npx prisma db seed`): `hamza@example.com`, `enes@example.com`, `bedirhan@example.com`, password `events2026`.
- **Postman:** run "Login" first, it saves the token for the other requests.

## Week 10: Testing and TypeScript

- **Unit tests** (`api/tests/validate.test.js`): the small function `validateEvent` in `api/validate.js` checks a new event. `POST /api/events` uses it.
- **API tests** (`api/tests/events.test.js` and `api/tests/auth.test.js`): Supertest sends requests to the app, like Postman in code. They check
  - the happy path: 200, 201 and 204
  - bad input: 400 (no title, short password, email already used)
  - security: 401 without a token or with a wrong token or password, and 403 for another user's event
  - missing events: 404
  - personal data: passwords are saved as bcrypt hashes, and `GET /api/users` never shows emails or hashes
- **app.js and server.js:** `app.js` has the routes, `server.js` starts them on port 3000. The tests import `app.js`, so they do not need a running server.
- **Test database:** `events_test`, set in `api/vitest.config.mjs`
- **TypeScript:** `events-web/src/services/api.ts` has the types of our API data (`EventItem`, `EventData`, `LoginData`). `npx tsc --noEmit` shows no errors.

## Lighthouse Accessibility (Week 2)

Home page:

![Lighthouse home page](docs/lighthouse-home.png)

Register page:

![Lighthouse register page](docs/lighthouse-register.png)
