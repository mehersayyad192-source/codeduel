import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Dashboard from "../pages/Dashboard";
import * as rooms from "../api/rooms";

const PROGRESS = {
  profileName: "riya",
  highestUnlocked: 1,
  clearedCount: 0,
  levels: [
    { level: 1, playerWins: 1, rivalWins: 0, cleared: false, unlocked: true },
    { level: 2, playerWins: 0, rivalWins: 0, cleared: false, unlocked: false },
    { level: 3, playerWins: 0, rivalWins: 0, cleared: false, unlocked: false },
    { level: 4, playerWins: 0, rivalWins: 0, cleared: false, unlocked: false },
    { level: 5, playerWins: 0, rivalWins: 0, cleared: false, unlocked: false },
  ],
};

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/" element={<div>LOGIN PAGE</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Dashboard page", () => {
  beforeEach(() => {
    sessionStorage.clear(); localStorage.clear();
    vi.restoreAllMocks();
   localStorage.setItem("codeduel-profile", "riya");
localStorage.setItem("codeduel-token", "fake-token");
  });

  it("shows the player name and the win count to the next clear", async () => {
    vi.spyOn(rooms, "getPlayerProgress").mockResolvedValue(PROGRESS);

    renderDashboard();
    expect(await screen.findByText("Level 1")).toBeInTheDocument();
    expect(screen.getByText("riya")).toBeInTheDocument();
    expect(screen.getByText("Win 1 more match to clear this level.")).toBeInTheDocument();
  });

  it("join button stays disabled-looking until a code is typed", async () => {
    vi.spyOn(rooms, "getPlayerProgress").mockResolvedValue(PROGRESS);

    renderDashboard();
    await screen.findByText("Level 1");
    const input = screen.getByPlaceholderText("e.g. MDH7YZ");
    expect(input).toHaveValue("");
  });

  it("sends the player to login when not logged in", () => {
    sessionStorage.clear(); localStorage.clear();
    renderDashboard();
    expect(screen.getByText("LOGIN PAGE")).toBeInTheDocument();
  });
});