 import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { clearProfile, getHighestUnlocked, getProfile, setCurrentLevel } from "../api/session";

// Level list. Change titles or difficulty here.
const LEVELS = [
  { id: 1, title: "Warm-up", difficulty: "Easy", desc: "Basic concepts. Good place to start." },
  { id: 2, title: "Getting Serious", difficulty: "Medium", desc: "Spring, SQL and React questions." },
  { id: 3, title: "Hard Mode", difficulty: "Hard", desc: "Tricky output and internals." },
  { id: 4, title: "Advanced", difficulty: "Advanced", desc: "Deep concepts and complexity." },
  { id: 5, title: "Final Boss", difficulty: "Mixed", desc: "Everything together. Clear it to be the champ." },
];

export default function Levels() {
  const navigate = useNavigate();
  const name = getProfile();
  const unlocked = getHighestUnlocked();

  // Level shown in the right panel (starts with the highest unlocked level)
  const [selected, setSelected] = useState(unlocked);

  // Not logged in: back to login
  if (!name) return <Navigate to="/" replace />;

  const cleared = unlocked - 1;
  const current = LEVELS.find((l) => l.id === selected) || LEVELS[0];

  // State: done (cleared), current (next to play), locked
  function stateOf(id) {
    if (id < unlocked) return "done";
    if (id === unlocked) return "current";
    return "locked";
  }

  // Save the chosen level, then go to room creation
  function playLevel(id) {
    setCurrentLevel(id);
    navigate("/create");
  }

  function logout() {
    clearProfile();
    navigate("/", { replace: true });
  }

  return (
    <div className="db-root">
      <div className="db-grid" />
      <div className="db-scan" />

      {/* Top navigation (same as dashboard) */}
      <header className="db-nav">
        <div className="db-logo">
          CODE<span>DUEL</span>
        </div>

        <nav className="db-tabs">
          <button className="db-tab" onClick={() => navigate("/dashboard")}>Play</button>
          <button className="db-tab active">Levels</button>
          <button className="db-tab" onClick={() => navigate("/create")}>Create room</button>
        </nav>

        <div className="db-user">
          <span className="db-avatar">{name[0].toUpperCase()}</span>
          <div className="db-user-text">
            <b>{name}</b>
            <small>LEVEL {String(unlocked).padStart(2, "0")}</small>
          </div>
          <button className="db-logout" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="db-body lv-body">
        {/* Left: progress summary */}
        <aside className="db-side">
          <p className="db-kicker-small">OPS / 002</p>
          <h3 className="db-side-title">LEVEL<br />MAP</h3>

          <div className="db-side-foot">
            <span>Progress</span>
            <div className="db-bar">
              <i style={{ width: `${(cleared / LEVELS.length) * 100}%` }} />
            </div>
            <small>{cleared} of {LEVELS.length} levels cleared</small>
          </div>
        </aside>

        {/* Center: level list */}
        <section className="lv-list">
          <p className="db-kicker">+ CHOOSE YOUR LEVEL</p>
          <h1 className="lv-title">
            PICK THE<br />
            <span>NEXT FIGHT.</span>
          </h1>

          {LEVELS.map((lv) => {
            const state = stateOf(lv.id);
            return (
              <button
                key={lv.id}
                className={`lv-row ${state} ${selected === lv.id ? "selected" : ""}`}
                disabled={state === "locked"}
                onClick={() => setSelected(lv.id)}
              >
                <span className="lv-num">{lv.id}</span>
                <span className="lv-info">
                  <b>{lv.title}</b>
                  <small>{lv.difficulty} · {lv.desc}</small>
                </span>
                <span className="lv-status">
                  {state === "done" ? "Cleared" : state === "current" ? "Next" : "Locked"}
                </span>
              </button>
            );
          })}
        </section>

        {/* Right: mission panel for the selected level */}
        <aside className="db-mission">
          <div className="db-mission-head">
            <span>MISSION SPECIFICATION</span>
            <span className="db-ready">● READY</span>
          </div>

          <div className="db-hex">{String(current.id).padStart(2, "0")}</div>
          <h2 className="db-mission-title">Level {current.id}</h2>
          <p className="db-mission-sub">{current.title} · {current.difficulty}</p>
          <p className="db-mission-desc">{current.desc}</p>

          <button
            className="db-play"
            disabled={current.id > unlocked}
            onClick={() => playLevel(current.id)}
          >
            <span>LET'S PLAY</span>
            <span className="db-arrow">→</span>
          </button>
          <p className="db-foot">Create a room and send the link to your rival.</p>
        </aside>
      </div>
    </div>
  );
}