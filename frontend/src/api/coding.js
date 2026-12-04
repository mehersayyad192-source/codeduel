const BASE = "/api/coding";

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
      // Not JSON, keep the default message
    }
    throw new Error(message);
  }

  return res.json();
}

export const getCodingProblems = () => http("GET", `${BASE}/problems`);
export const getCodingProblem = (id) => http("GET", `${BASE}/problems/${id}`);
export const submitCode = (id, code) => http("POST", `${BASE}/problems/${id}/submit`, { code });