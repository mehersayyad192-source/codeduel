import { describe, it, expect, beforeEach } from "vitest";
import { saveProfile, getProfile, getToken, clearProfile } from "../api/session";

describe("session", () => {
  beforeEach(() => {
    sessionStorage.clear(); localStorage.clear();
  });

  it("saves the profile name and token", () => {
    saveProfile("riya", "abc.def.ghi");
    expect(getProfile()).toBe("riya");
    expect(getToken()).toBe("abc.def.ghi");
  });

  it("clears both profile and token on logout", () => {
    saveProfile("riya", "token");
    clearProfile();
    expect(getProfile()).toBe("");
    expect(getToken()).toBe("");
  });

  it("returns empty values when nothing is saved", () => {
    expect(getProfile()).toBe("");
    expect(getToken()).toBe("");
  });
});