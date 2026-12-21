import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Levels from "../pages/Levels";
import * as rooms from "../api/rooms";

const PROGRESS = {
  profileName: "riya",
  highestUnlocked: 2,
  clearedCount: 1,
  levels: [
    { level: 1, playerWins: 2, rivalWins: 0, cleared: true, unlocked: true },
    { level: 2, playerWins: 0, rivalWins: 0, cleared: false, unlocked: true },
    { level: 3, playerWins: 0, rivalWins: 0, cleared: false, unlocked: false },
    { level: 4, playerWins: 0, rivalWins: 0, cleared: false, unlocked: false },
    { level: 5, playerWins: 0, rivalWins: 0, cleared: false, unlocked: false },
  ],
};

function renderLevels() {
  return render(
    <MemoryRouter initialEntries={["/levels"]}>
      <Routes>
        <Route path="/levels" element={<Levels />} />
        <Route path="/" element={<div>LOGIN PAGE</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Levels page", () => {
  beforeEach(() => {
    sessionStorage.clear(); localStorage.clear();
    vi.restoreAllMocks();
   localStorage.setItem("codeduel-profile", "riya");
localStorage.setItem("codeduel-token", "fake-token");
  });

  it("shows the cleared level and the next level from the backend", async () => {
    vi.spyOn(rooms, "getPlayerProgress").mockResolvedValue(PROGRESS);

    renderLevels();
    expect(await screen.findByText("Warm-up")).toBeInTheDocument();
    expect(screen.getByText("Cleared")).toBeInTheDocument();
    expect(screen.getByText("Next")).toBeInTheDocument();
  });

  it("locks levels that are not unlocked yet", async () => {
    vi.spyOn(rooms, "getPlayerProgress").mockResolvedValue(PROGRESS);

    renderLevels();
    const locked = await screen.findByRole("button", { name: /Level 3, Hard Mode, locked/i });
    expect(locked).toBeDisabled();
  });

  it("shows the error with a retry button when progress fails", async () => {
    vi.spyOn(rooms, "getPlayerProgress").mockRejectedValue(new Error("Server is down"));

    renderLevels();
    expect(await screen.findByText("Server is down")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});