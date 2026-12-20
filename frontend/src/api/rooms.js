 import { clearProfile, getProfile, getRefreshToken, getToken, saveProfile } from "./session";

const BASE = "/api/rooms";

// One refresh at a time: parallel 401s share the same refresh call
let refreshing = null;

async function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  try {
    const res = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    saveProfile(data.name || getProfile(), data.token, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

function renewSession() {
  if (!refreshing) {
    refreshing = refreshSession().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

function send(method, url, body) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return fetch(url, {
    method,
    headers: Object.keys(headers).length ? headers : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
}

// Sends a request with the JWT. On 401 it renews the session once and retries.
// If renewing fails too, the player goes back to login.
export async function http(method, url, body, retried = false) {
  const res = await send(method, url, body);

  if (res.status === 401) {
    if (!retried && (await renewSession())) {
      return http(method, url, body, true);
    }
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