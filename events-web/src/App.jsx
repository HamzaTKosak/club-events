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
          <Route path="/new" element={<EventForm />} />
        </Routes>
      </main>
    </div>
  );
}
