# events-web

The React app of our Club Events project (MIS 457 Week 8). It uses the API in `../api`.

1. Start the API first (see the main README).
2. Copy `.env.example` and name the copy `.env` (it is not on GitHub).
3. Run:

   ```
   npm install
   npm run dev
   ```

4. Open `http://localhost:5173`.

`.env` has the address of the API (`VITE_API_URL`).

- `src/services/api.ts` - all fetch calls, with TypeScript types (Week 10)
- `src/pages/EventList.jsx` - list of events (`/`)
- `src/pages/EventDetail.jsx` - one event with Edit and Delete (`/events/:id`)
- `src/pages/EventForm.jsx` - create (`/new`) and edit (`/events/:id/edit`) form
