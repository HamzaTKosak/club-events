import { useEffect, useState } from "react";
import { getEvents } from "../services/api.js";

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");

  // [] = load the events only once, when the page opens
  useEffect(() => {
    getEvents()
      .then(data => {
        setEvents(data);
        setStatus("ok");
      })
      .catch(() => setStatus("error"));
  }, []);

  if (status === "loading") return <p>Loading...</p>;
  if (status === "error") return <p className="error">Something went wrong.</p>;
  if (events.length === 0) return <p>No events yet.</p>;

  return (
    <ul className="event-list">
      {events.map(e => (
        <li key={e.id}>
          {e.title}
          <p className="info">{e.date.slice(0, 10)} · {e.place}</p>
        </li>
      ))}
    </ul>
  );
}
