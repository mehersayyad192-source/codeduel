 import { clearProfile, getToken } from "./session";

const BASE = "/api/rooms";

// Sends a request with the JWT. A 401 means the token is missing or expired: go to login.
export async function http(method, url, body) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers: Object.keys(headers).length ? headers : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    clearProfile();
    window.location.href = "/";
    throw new Error("Please log in again");
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.message) message = data.message;
    } catch {
      // Not JSON, keep the default message
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

// Rooms
export const createRoom = (level) =>
  http("POST", BASE, { level });

export const getRoom = (code) =>
  http("GET", `${BASE}/${code}`);

export const joinRoom = (code) =>
  http("POST", `${BASE}/${code}/join`);

export const startRoom = (code) =>
  http("POST", `${BASE}/${code}/start`);

// Quiz
export const getQuestions = (code) =>
  http("GET", `${BASE}/${code}/questions`);

export const submitAnswer = (code, position, selectedOption) =>
  http("POST", `${BASE}/${code}/answers`, { position, selectedOption });

export const getReview = (code) =>
  http("GET", `${BASE}/${code}/review`);

export const getProgress = (code) =>
  http("GET", `${BASE}/${code}/progress`);

// Level progress (per profile, from the backend)
export const getPlayerProgress = () =>
  http("GET", "/api/progress/me");