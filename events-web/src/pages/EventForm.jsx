import { useState } from "react";
import { useNavigate } from "react-router";
import { createEvent } from "../services/api.js";

export default function EventForm() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [club, setClub] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault(); // no page reload
    try {
      await createEvent({ title, club, date, time, place, description });
      navigate("/");
    } catch (err) {
      // for example the API's 400 message: "title, date and place are required"
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>New event</h1>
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
