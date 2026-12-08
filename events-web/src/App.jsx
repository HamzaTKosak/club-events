import { Routes, Route, Link } from "react-router";
import EventList from "./pages/EventList.jsx";
import EventDetail from "./pages/EventDetail.jsx";
import EventForm from "./pages/EventForm.jsx";

export default function App() {
  return (
    <div>
      <nav aria-label="Main menu">
        <Link to="/">Events</Link>
        <Link to="/new">New event</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<EventList />} />
          <Route path="/events/:id" element={<EventDetail />} />
          {/* key: a new form for each page, so /new starts with empty inputs */}
          <Route path="/new" element={<EventForm key="new" />} />
          <Route path="/events/:id/edit" element={<EventForm key="edit" />} />
        </Routes>
      </main>
    </div>
  );
}
