import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { createEvent, getEvent, updateEvent } from "../services/api.js";

// One form for two pages:
// /new             -> create a new event (POST)
// /events/:id/edit -> load the event, change it and save it (PUT)
export default function EventForm() {
  const { id } = useParams(); // there is an id only on the edit page
  const isEdit = id !== undefined;
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [club, setClub] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");

  // edit page: load the event and put its values in the inputs
  useEffect(() => {
    if (!isEdit) return;
    getEvent(id)
      .then(event => {
        setTitle(event.title);
        setClub(event.club);
        setDate(event.date.slice(0, 10)); // "2026-12-02T00:00:00.000Z" -> "2026-12-02"
        setTime(event.time);
        setPlace(event.place);
        setDescription(event.description);
        setLoading(false);
      })
      .catch(err => {
        setLoadError(err.message);
        setLoading(false);
      });
  }, [id, isEdit]);

  async function handleSubmit(e) {
    e.preventDefault(); // no page reload
    const data = { title, club, date, time, place, description };
    try {
      if (isEdit) {
        // our API keeps the old value when a field is empty, so we check it here
        if (!title || !date || !place) {
          setError("title, date and place are required");
          return;
        }
        await updateEvent(id, data);
        navigate("/events/" + id);
      } else {
        await createEvent(data);
        navigate("/");
      }
    } catch (err) {
      // for example the API's 400 message: "title, date and place are required"
      setError(err.message);
    }
  }

  if (loading) return <p>Loading...</p>;
  if (loadError) return <p className="error">{loadError}</p>;

  return (
    <form onSubmit={handleSubmit}>
      <h1>{isEdit ? "Edit event" : "New event"}</h1>
      {error && <p className="error" role="alert">{error}</p>}

      <label htmlFor="title">Title</label>
      <input id="title" value={title} onChange={e => setTitle(e.target.value)} />

      <label htmlFor="club">Club</label>
      <input id="club" value={club} onChange={e => setClub(e.target.value)} />

      <label htmlFor="date">Date</label>
      <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} />

      <label htmlFor="time">Time</label>
      <input id="time" type="time" value={time} onChange={e => setTime(e.target.value)} />

      <label htmlFor="place">Place</label>
      <input id="place" value={place} onChange={e => setPlace(e.target.value)} />

      <label htmlFor="description">Description</label>
      <textarea id="description" rows="4" value={description} onChange={e => setDescription(e.target.value)} />

      <button>Save</button>
    </form>
  );
}
