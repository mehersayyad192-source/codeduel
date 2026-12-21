 import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "../pages/Login";
import { getProfile } from "../api/session";

describe("Login page", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("shows an error when name or password is empty", () => {
    render(<MemoryRouter><Login /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(screen.getByText(/enter your name and password/i)).toBeInTheDocument();
  });

  it("saves the profile and token after a successful login", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ name: "riya", token: "tok123", refreshToken: "ref456" }),
    });

    render(<MemoryRouter><Login /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/^name$/i), { target: { value: "riya" } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "secret123" } });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => expect(getProfile()).toBe("riya"));
    expect(localStorage.getItem("codeduel-token")).toBe("tok123");
  });

  it("shows the server message on a wrong password", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ message: "Wrong name or password" }),
    });

    render(<MemoryRouter><Login /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/^name$/i), { target: { value: "riya" } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "wrongpass" } });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByText(/wrong name or password/i)).toBeInTheDocument();
  });
});