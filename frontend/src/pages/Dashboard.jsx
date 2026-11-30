 import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { clearProfile, getHighestUnlocked, getProfile, setCurrentLevel } from "../api/session";

// Same level list as the Levels page
const LEVELS = [
  { id: 1, title: "Warm-up", difficulty: "Easy" },
  { id: 2, title: "Getting Serious", difficulty: "Medium" },
  { id: 3, title: "Hard Mode", difficulty: "Hard" },
  { id: 4, title: "Advanced", difficulty: "Advanced" },
  { id: 5, title: "Final Boss", difficulty: "Mixed" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const name = getProfile();
  const unlocked = getHighestUnlocked();
  const current = LEVELS.find((l) => l.id === unlocked) || LEVELS[0];

  // Mouse position in percent, used for the glow that follows the cursor
  const [mouse, setMouse] = useState({ x: 50, y: 40 });

  // Not logged in: back to login
  if (!name) return <Navigate to="/" replace />;

  function handleMove(e) {
    setMouse({
      x: (e.clientX / window.innerWidth) * 100,
      y: (e.clientY / window.innerHeight) * 100,
    });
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

  const cleared = unlocked - 1;

  return (
    <div className="db-root" onMouseMove={handleMove}>
      {/* Background layers */}
      <div className="db-grid" />
      <div className="db-scan" />
      <div
        className="db-glow"
        style={{ left: `${mouse.x}%`, top: `${mouse.y}%` }}
      />

      {/* Top navigation */}
      <header className="db-nav">
        <div className="db-logo">
          CODE<span>DUEL</span>
        </div>

        <nav className="db-tabs">
          <button className="db-tab active">Play</button>
          <button className="db-tab" onClick={() => navigate("/levels")}>Levels</button>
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

      <div className="db-body">
        {/* Left: protocol menu */}
        <aside className="db-side">
          <p className="db-kicker-small">OPS / 001</p>
          <h3 className="db-side-title">SELECT<br />PROTOCOL</h3>

          <button className="db-proto active" onClick={() => navigate("/levels")}>
            Levels
          </button>
          <button className="db-proto" onClick={() => navigate("/create")}>
            Create room
          </button>
          <button className="db-proto" onClick={logout}>
            Switch player
          </button>

          <div className="db-side-foot">
            <span>Progress</span>
            <div className="db-bar">
              <i style={{ width: `${(cleared / LEVELS.length) * 100}%` }} />
            </div>
            <small>{cleared} of {LEVELS.length} levels cleared</small>
          </div>
        </aside>

        {/* Center: hero */}
        <section className="db-hero">
          <p className="db-kicker">+ LEVEL PROTOCOL</p>
          <h1 className="db-title">
            CLEAR THE<br />
            <span>LEVELS.</span>
          </h1>
          <p className="db-lead">
            Win 2 matches to clear a level. Every cleared level unlocks the next one.
          </p>

          <div className="db-stats">
            <div>
              <b>{cleared}</b>
              <small>Levels cleared</small>
            </div>
            <div>
              <b>{LEVELS.length}</b>
              <small>Total levels</small>
            </div>
            <div>
              <b>10</b>
              <small>Questions per match</small>
            </div>
          </div>

          <div className="db-cards">
            <button className="db-card" onClick={() => navigate("/levels")}>
              <span className="db-card-tag">Map</span>
              <b>Pick a level</b>
              <small>See which levels are done, current, or locked.</small>
            </button>
            <button className="db-card" onClick={() => navigate("/create")}>
              <span className="db-card-tag">Multiplayer</span>
              <b>Invite a rival</b>
              <small>Create a room and share the link.</small>
            </button>
          </div>
        </section>

        {/* Right: mission panel */}
        <aside className="db-mission">
          <div className="db-mission-head">
            <span>MISSION SPECIFICATION</span>
            <span className="db-ready">● READY</span>
          </div>

          <div className="db-hex">{String(current.id).padStart(2, "0")}</div>
          <h2 className="db-mission-title">Level {current.id}</h2>
          <p className="db-mission-sub">{current.title} · {current.difficulty}</p>
          <p className="db-mission-desc">
            Win 2 matches on this level to unlock the next one.
          </p>

          <p className="db-label">SELECT LEVEL</p>
          <div className="db-levels">
            {LEVELS.map((l) => {
              const state =
                l.id < unlocked ? "done" : l.id === unlocked ? "current" : "locked";
              return (
                <button
                  key={l.id}
                  className={`db-lv ${state}`}
                  disabled={state === "locked"}
                  onClick={() => playLevel(l.id)}
                >
                  {l.id}
                </button>
              );
            })}
          </div>

          <button className="db-play" onClick={() => playLevel(current.id)}>
            <span>LET'S PLAY</span>
            <span className="db-arrow">→</span>
          </button>
          <p className="db-foot">Create a room and send the link to your rival.</p>
        </aside>
      </div>
    </div>
  );
}