 const BASE = "/api/rooms";

async function http(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.message) message = data.message;
    } catch {
      // Response was not JSON, keep the default message
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

// Rooms
export const createRoom = (guestName, level) =>
  http("POST", BASE, { guestName, level });

export const getRoom = (code) =>
  http("GET", `${BASE}/${code}`);

export const joinRoom = (code, name) =>
  http("POST", `${BASE}/${code}/join`, { name });

export const startRoom = (code) =>
  http("POST", `${BASE}/${code}/start`);

// Quiz
export const getQuestions = (code) =>
  http("GET", `${BASE}/${code}/questions`);

export const submitAnswer = (code, playerName, position, selectedOption) =>
  http("POST", `${BASE}/${code}/answers`, { playerName, position, selectedOption });

export const getReview = (code, player) =>
  http("GET", `${BASE}/${code}/review?player=${encodeURIComponent(player)}`);

export const getProgress = (code, player) =>
  http("GET", `${BASE}/${code}/progress?player=${encodeURIComponent(player)}`);

// Level progress (per profile, from the backend)
export const getPlayerProgress = (profile) =>
  http("GET", `/api/progress/${encodeURIComponent(profile)}`);
 
 