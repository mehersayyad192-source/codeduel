 import { http } from "./rooms";

const BASE = "/api/coding";

export const getCodingProblems = () => http("GET", `${BASE}/problems`);
export const getCodingProblem = (id) => http("GET", `${BASE}/problems/${id}`);
export const submitCode = (id, code) => http("POST", `${BASE}/problems/${id}/submit`, { code });