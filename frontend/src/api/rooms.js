 const BASE = "/api/rooms";

async function http(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `Request fail hua (${res.status})`;
    try {
      const data = await res.json();
      if (data.message) message = data.message;
    } catch {
      // response JSON nahi tha, default message use hoga
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

export const createRoom = (guestName) =>
  http("POST", BASE, { guestName });

export const getRoom = (code) =>
  http("GET", `${BASE}/${code}`);

export const joinRoom = (code, name) =>
  http("POST", `${BASE}/${code}/join`, { name });

export const startRoom = (code) =>
  http("POST", `${BASE}/${code}/start`);

export const getQuestions = (code) =>
  http("GET", `${BASE}/${code}/questions`);

export const submitAnswer = (code, playerName, position, selectedOption) =>
  http("POST", `${BASE}/${code}/answers`, { playerName, position, selectedOption });

export const getReview = (code, player) =>
  http("GET", `${BASE}/${code}/review?player=${encodeURIComponent(player)}`);
export const getProgress = (code, player) =>
  http("GET", `${BASE}/${code}/progress?player=${encodeURIComponent(player)}`);