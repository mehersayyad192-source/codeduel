import { getToken } from "./session";

// Tells the server to revoke this user's tokens. Errors are ignored:
// the local session is cleared either way.
export async function logoutOnServer() {
  const token = getToken();
  if (!token) return;
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // Network down: local logout still happens
  }
}

// Asks the server for a reset code (always the same answer, so names cannot be guessed)
export async function requestResetCode(name) {
  const res = await fetch("/api/auth/forgot", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Could not send the code");
  return data.message;
}

// Sets a new password with the 6-digit code from the email
export async function resetPassword(name, code, newPassword) {
  const res = await fetch("/api/auth/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, code, newPassword }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Could not reset the password");
  return data.message;
}