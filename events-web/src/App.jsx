import { Routes, Route, Link, Navigate, useNavigate } from "react-router";
import EventList from "./pages/EventList.jsx";
import EventDetail from "./pages/EventDetail.jsx";
import EventForm from "./pages/EventForm.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import PrivacyPage from "./pages/PrivacyPage.jsx";
import { useAuth } from "./auth.jsx";

export default function App() {
  const { name, logout } = useAuth();
  const navigate = useNavigate();

  // log out and go back to the list
  // (on a login-only page like /new the router sends us to /login instead)
  function handleLogout() {
    navigate("/");
    logout();
  }

  return (
    <div>
      <nav aria-label="Main menu">
        <Link to="/">Events</Link>
        {name ? (
          <>
            <Link to="/new">New event</Link>
            <span className="user">{name}</span>
            <button onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Sign up</Link>
          </>
        )}
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<EventList />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          {/* only for logged-in users, the others go to /login */}
          {/* key: a new form for each page, so /new starts with empty inputs */}
          <Route path="/new" element={name ? <EventForm key="new" /> : <Navigate to="/login" />} />
          <Route path="/events/:id/edit" element={name ? <EventForm key="edit" /> : <Navigate to="/login" />} />
        </Routes>
      </main>
      <footer>
        <Link to="/privacy">Privacy notice</Link>
      </footer>
    </div>
  );
}
