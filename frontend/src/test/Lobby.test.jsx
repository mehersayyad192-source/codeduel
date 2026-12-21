import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Lobby from "../pages/Lobby";
import * as rooms from "../api/rooms";
import * as socket from "../api/socket";

function renderLobby() {
  return render(
    <MemoryRouter initialEntries={["/room/ABC123"]}>
      <Routes>
        <Route path="/room/:code" element={<Lobby />} />
        <Route path="/room/:code/play" element={<div>PLAY PAGE</div>} />
        <Route path="/room/:code/result" element={<div>RESULT PAGE</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Lobby page", () => {
  beforeEach(() => {
    sessionStorage.clear(); localStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(socket, "subscribeRoom").mockReturnValue(() => {});
  });

  it("shows the waiting state to the host", async () => {
   localStorage.setItem("codeduel-profile", "siya");
    sessionStorage.setItem("codeduel-name-ABC123", "siya");
    vi.spyOn(rooms, "getRoom").mockResolvedValue({
      code: "ABC123", status: "WAITING", maxPlayers: 2, players: [{ name: "siya" }],
    });

    renderLobby();
    expect(await screen.findByText("Waiting for the other player")).toBeInTheDocument();
    expect(screen.getByText(/siya \(host\)/)).toBeInTheDocument();
  });

  it("shows a join button to a player who is not in the room yet", async () => {
   localStorage.setItem("codeduel-profile", "piu");
    vi.spyOn(rooms, "getRoom").mockResolvedValue({
      code: "ABC123", status: "WAITING", maxPlayers: 2, players: [{ name: "siya" }],
    });

    renderLobby();
    expect(await screen.findByRole("button", { name: "Join room" })).toBeInTheDocument();
  });

  it("keeps Start match disabled until two players are in the room", async () => {
   localStorage.setItem("codeduel-profile", "siya");
    sessionStorage.setItem("codeduel-name-ABC123", "siya");
    vi.spyOn(rooms, "getRoom").mockResolvedValue({
      code: "ABC123", status: "WAITING", maxPlayers: 2, players: [{ name: "siya" }],
    });

    renderLobby();
    const start = await screen.findByRole("button", { name: "Start match" });
    expect(start).toBeDisabled();
  });
});