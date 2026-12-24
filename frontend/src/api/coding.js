 import { getToken } from "./session";

import { http } from "./rooms";

const BASE = "/api/coding";

export const getCodingProblems = () => http("GET", `${BASE}/problems`);
export const getCodingProblem = (id) => http("GET", `${BASE}/problems/${id}`);

// language: "JAVA" or "JAVASCRIPT"
export const submitCode = (id, code, language) =>
  http("POST", `${BASE}/problems/${id}/submit`, { code, language });
// AI line-by-line explanation of the student's code
export async function explainCode(id, code, language, passed, total) {
  const res = await fetch(`/api/coding/problems/${id}/explain`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ code, language, passed, total }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "AI explanation is busy. Try again in a moment.");
  }
  return data.explanation;
}