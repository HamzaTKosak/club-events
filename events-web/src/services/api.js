// All fetch calls of the app are in this file.
// The address of our API is in .env (VITE_API_URL).

const BASE = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  // Week 9: send the login token with every request (if we have one)
  const token = localStorage.getItem("token");
  const res = await fetch(BASE + path, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {})
    },
    ...options
  });
  if (!res.ok) {
    // our API sends { "error": "..." } for 400, 401, 403, 404 and 500
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "HTTP " + res.status);
  }
  return res.status === 204 ? null : res.json();
}

export const getEvents = () => request("/events");

export const getEvent = (id) => request("/events/" + id);

export const createEvent = (data) =>
  request("/events", { method: "POST", body: JSON.stringify(data) });

export const updateEvent = (id, data) =>
  request("/events/" + id, { method: "PUT", body: JSON.stringify(data) });

export const deleteEvent = (id) =>
  request("/events/" + id, { method: "DELETE" });

export const register = (name, email, password) =>
  request("/auth/register",
    { method: "POST", body: JSON.stringify({ name, email, password }) });

export const login = (email, password) =>
  request("/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }) });
