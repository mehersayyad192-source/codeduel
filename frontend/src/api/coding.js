 import { http } from "./rooms";

const BASE = "/api/coding";

export const getCodingProblems = () => http("GET", `${BASE}/problems`);
export const getCodingProblem = (id) => http("GET", `${BASE}/problems/${id}`);

// language: "JAVA" or "JAVASCRIPT"
export const submitCode = (id, code, language) =>
  http("POST", `${BASE}/problems/${id}/submit`, { code, language });