import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { getEvent, deleteEvent } from "../services/api.js";

export default function EventDetail() {
  const { id } = useParams(); // "/events/2" -> "2"
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");

  // [id] = load again when the id in the URL changes
  useEffect(() => {
    getEvent(id).then(setEvent).catch(e => setError(e.message));
  }, [id]);

  async function handleDelete() {
    try {
      await deleteEvent(id);
      navigate("/");
    } catch (e) {
      setError(e.message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!event) return <p>Loading...</p>;

  return (
    <div>
      <h1>{event.title}</h1>
      <p><strong>Date:</strong> {event.date.slice(0, 10)} {event.time}</p>
      <p><strong>Place:</strong> {event.place}</p>
      {event.club && <p><strong>Club:</strong> {event.club}</p>}
      {event.organizer && <p><strong>Organizer:</strong> {event.organizer.name}</p>}
      {event.description && <p>{event.description}</p>}
      <Link className="button" to={"/events/" + id + "/edit"}>Edit</Link>
      <button onClick={handleDelete}>Delete</button>
    </div>
  );
}
