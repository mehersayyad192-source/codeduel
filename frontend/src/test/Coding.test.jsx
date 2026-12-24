import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Coding from "../pages/Coding";
import * as coding from "../api/coding";

const PROBLEMS = [
  { id: 1, title: "Reverse a string", points: 10, testCount: 3 },
  { id: 2, title: "Sum of an array", points: 20, testCount: 3 },
];

describe("Coding arena", () => {
  beforeEach(() => {
    sessionStorage.clear(); localStorage.clear();
   localStorage.setItem("codeduel-profile", "riya");
localStorage.setItem("codeduel-token", "fake-token");
    vi.restoreAllMocks();
  });

  it("lists the coding problems", async () => {
    vi.spyOn(coding, "getCodingProblems").mockResolvedValue(PROBLEMS);

    render(
      <MemoryRouter initialEntries={["/coding"]}>
        <Routes>
          <Route path="/coding" element={<Coding />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Reverse a string")).toBeInTheDocument();
    expect(screen.getByText("Sum of an array")).toBeInTheDocument();
    // expect(screen.getByText("10 pt")).toBeInTheDocument();
        expect(screen.getByText(/10\s*pt/)).toBeInTheDocument();
  });

  it("shows an error when problems fail to load", async () => {
    vi.spyOn(coding, "getCodingProblems").mockRejectedValue(new Error("Server is down"));

    render(
      <MemoryRouter initialEntries={["/coding"]}>
        <Routes>
          <Route path="/coding" element={<Coding />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Server is down")).toBeInTheDocument();
  });
});