 import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, saveProfile } from "../api/session";

const API = "/api/auth";

export default function Login() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Already logged in in this tab: go straight to the dashboard
  useEffect(() => {
    if (getProfile()) navigate("/dashboard", { replace: true });
  }, [navigate]);

  async function submit() {
    const clean = name.trim();
    if (!clean || !password) {
      setError("Enter your name and password");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: clean, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // Server sends a message for validation and wrong password errors
        setError(data.message || (res.status === 401 ? "Wrong name or password" : "Something went wrong"));
        return;
      }

      saveProfile(data.name, data.token);
      navigate("/dashboard", { replace: true });
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    } finally {
      setBusy(false);
    }
  }

  function onKey(e) {
    if (e.key === "Enter") submit();
  }

  return (
    <div className="db-root login-root">
      <div className="db-grid" />
      <div className="db-scan" />

      <div className="login-wrap">
        <div className="login-brand">
          CODE<span>DUEL</span>
        </div>
        <p className="db-kicker">+ 1V1 QUIZ BATTLE</p>
        <h1 className="login-title">
          ENTER THE<br />
          <span>ARENA.</span>
        </h1>
        <p className="login-sub">
          {mode === "login" ? "Log in to continue." : "Create your player account."}
        </p>

        <div className="login-box">
          <label className="db-label" htmlFor="pname">NAME</label>
          <input
            id="pname"
            className="login-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={onKey}
            placeholder="3-20 letters, digits or _"
            maxLength={20}
            autoFocus
          />

          <label className="db-label" htmlFor="ppass">PASSWORD</label>
          <input
            id="ppass"
            type="password"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={onKey}
            placeholder="At least 6 characters"
            maxLength={72}
          />

          <button className="db-play login-btn" onClick={submit} disabled={busy}>
            <span>{busy ? "PLEASE WAIT..." : mode === "login" ? "LOG IN" : "CREATE ACCOUNT"}</span>
            <span className="db-arrow">→</span>
          </button>

          <button
            className="db-logout login-switch"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "New player? Create an account" : "Already have an account? Log in"}
          </button>

          {error && <p className="login-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}