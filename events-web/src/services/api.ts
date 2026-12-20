// All fetch calls of the app are in this file.
// Week 10: this file is in TypeScript. The interfaces describe the data of our API.
// The address of our API is in .env (VITE_API_URL).

const BASE: string = import.meta.env.VITE_API_URL;

// one event from the API
export interface EventItem {
  id: number;
  title: string;
  club: string;
  date: string;
  time: string;
  place: string;
  description: string;
  organizerId: number | null;
  organizer?: { id: number; name: string } | null; // only in GET answers
}

// what the form sends when we create or edit an event
export interface EventData {
  title: string;
  club: string;
  date: string;
  time: string;
  place: string;
  description: string;
}

// the answer of the login route
export interface LoginData {
  token: string;
  name: string;
  userId: number;
}

async function request(path: string, options: RequestInit = {}): Promise<any> {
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

export const getEvents = (): Promise<EventItem[]> => request("/events");

export const getEvent = (id: string | number): Promise<EventItem> =>
  request("/events/" + id);

export const createEvent = (data: EventData): Promise<EventItem> =>
  request("/events", { method: "POST", body: JSON.stringify(data) });

export const updateEvent = (id: string | number, data: EventData): Promise<EventItem> =>
  request("/events/" + id, { method: "PUT", body: JSON.stringify(data) });

export const deleteEvent = (id: string | number): Promise<null> =>
  request("/events/" + id, { method: "DELETE" });

export const register = (
  name: string, email: string, password: string
): Promise<{ id: number; name: string }> =>
  request("/auth/register",
    { method: "POST", body: JSON.stringify({ name, email, password }) });

export const login = (email: string, password: string): Promise<LoginData> =>
  request("/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }) });
