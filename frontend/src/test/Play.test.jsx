import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Play from "../pages/Play";
import * as rooms from "../api/rooms";

const QUESTIONS = [
  {
    position: 1,
    topic: "Java",
    level: "EASY",
    text: "Why is String immutable?",
    options: ["Security", "Memory", "GC", "Mutable"],
    timeLimit: 20,
  },
];

function renderPlay() {
  return render(
    <MemoryRouter initialEntries={["/room/ABC123/play"]}>
      <Routes>
        <Route path="/room/:code/play" element={<Play />} />
        <Route path="/room/:code/result" element={<div>RESULT PAGE</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Play page", () => {
  beforeEach(() => {
    sessionStorage.clear(); localStorage.clear();
    // Player name for this room (the Play page reads it from sessionStorage)
    sessionStorage.setItem("codeduel-name-ABC123", "riya");
    vi.restoreAllMocks();

    vi.spyOn(rooms, "getQuestions").mockResolvedValue(QUESTIONS);
    vi.spyOn(rooms, "getProgress").mockResolvedValue({
      rival: { rivalName: "aman", rivalAnswered: 0, rivalFinished: false },
    });
  });

  it("shows the question and its options", async () => {
    renderPlay();
    expect(await screen.findByText("Why is String immutable?")).toBeInTheDocument();
    expect(screen.getByText("Security")).toBeInTheDocument();
    expect(screen.getByText("Mutable")).toBeInTheDocument();
  });

  it("shows the rival status from progress", async () => {
    renderPlay();
    expect(await screen.findByText(/aman has not started yet/i)).toBeInTheDocument();
  });

  it("sends the chosen option to the server", async () => {
    const submit = vi.spyOn(rooms, "submitAnswer").mockResolvedValue({ finished: false });
    renderPlay();

    fireEvent.click(await screen.findByText("Security"));

    await waitFor(() => expect(submit).toHaveBeenCalledWith("ABC123", 1, 0));
  });
});