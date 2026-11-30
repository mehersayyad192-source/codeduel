 import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, saveProfile } from "../api/session";

export default function Login() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Already logged in: go straight to dashboard
  useEffect(() => {
    if (getProfile()) navigate("/dashboard", { replace: true });
  }, [navigate]);

  function handleLogin() {
    const clean = name.trim();
    if (clean.length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }
    saveProfile(clean);
    navigate("/dashboard", { replace: true });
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
        <p className="login-sub">Pick a name. Clear levels. Beat your rival.</p>

        <div className="login-box">
          <label className="db-label" htmlFor="pname">YOUR NAME</label>
          <input
            id="pname"
            className="login-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            placeholder="e.g. Riya"
            maxLength={20}
            autoFocus
          />

          <button className="db-play login-btn" onClick={handleLogin}>
            <span>CONTINUE</span>
            <span className="db-arrow">→</span>
          </button>

          {error && <p className="login-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}