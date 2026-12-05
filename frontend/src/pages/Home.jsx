 import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { createRoom } from "../api/rooms";
import { getCurrentLevel, getProfile, saveName } from "../api/session";

const LEVEL_TITLES = {
  1: "Warm-up", 2: "Getting Serious", 3: "Hard Mode", 4: "Advanced", 5: "Final Boss",
};

export default function Home() {
  const navigate = useNavigate();
  const profile = getProfile();
  const level = getCurrentLevel();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Not logged in: back to login
  if (!profile) return <Navigate to="/" replace />;

  async function handleCreate() {
    setLoading(true);
    setError("");
    try {
      // Host name comes from the token, only the level is sent
      const room = await createRoom(level);
      saveName(room.code, profile);
      navigate(`/room/${room.code}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="db-root">
      <div className="db-grid" />
      <div className="db-scan" />

      <header className="db-nav">
        <div className="db-logo">CODE<span>DUEL</span></div>
        <nav className="db-tabs">
          <button className="db-tab" onClick={() => navigate("/dashboard")}>Play</button>
          <button className="db-tab" onClick={() => navigate("/levels")}>Levels</button>
          <button className="db-tab active">Create room</button>
          <button className="db-tab" onClick={() => navigate("/coding")}>Coding arena</button>
        </nav>
        <div className="db-user">
          <span className="db-avatar">{profile[0].toUpperCase()}</span>
          <div className="db-user-text">
            <b>{profile}</b>
            <small>LEVEL {String(level).padStart(2, "0")}</small>
          </div>
        </div>
      </header>

      <div className="db-body lv-body">
        <aside className="db-side">
          <p className="db-kicker-small">OPS / 003</p>
          <h3 className="db-side-title">CREATE<br />ROOM</h3>
          <p className="db-side-note">Your rival joins with the link you share.</p>
        </aside>

        <section className="lv-list">
          <p className="db-kicker">+ ROOM SETUP</p>
          <h1 className="lv-title">
            SEND THE<br />
            <span>INVITE.</span>
          </h1>
          <p className="login-sub">
            Level {level} · {LEVEL_TITLES[level] || "Warm-up"}. Create a room, then share the link.
          </p>

          <div className="create-box">
            <div className="create-row">
              <span className="db-label">HOST</span>
              <b>{profile}</b>
            </div>
            <div className="create-row">
              <span className="db-label">LEVEL</span>
              <b>{level}</b>
            </div>
            <div className="create-row">
              <span className="db-label">QUESTIONS</span>
              <b>10 MCQ</b>
            </div>

            <button className="db-play" onClick={handleCreate} disabled={loading}>
              <span>{loading ? "CREATING..." : "CREATE ROOM"}</span>
              <span className="db-arrow">→</span>
            </button>

            {error && <p className="login-error">{error}</p>}
          </div>
        </section>

        <aside className="db-mission">
          <div className="db-mission-head">
            <span>MISSION SPECIFICATION</span>
            <span className="db-ready">● READY</span>
          </div>
          <div className="db-hex">{String(level).padStart(2, "0")}</div>
          <h2 className="db-mission-title">Level {level}</h2>
          <p className="db-mission-sub">{LEVEL_TITLES[level] || "Warm-up"}</p>
          <p className="db-mission-desc">Win 2 matches on this level to clear it.</p>
        </aside>
      </div>
    </div>
  );
}