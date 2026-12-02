 import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getPlayerProgress } from "../api/rooms";
import { clearProfile, getProfile, setCurrentLevel } from "../api/session";

// Level titles and difficulty (display only)
const LEVEL_INFO = {
  1: { title: "Warm-up", difficulty: "Easy", desc: "Basic concepts. Good place to start." },
  2: { title: "Getting Serious", difficulty: "Medium", desc: "Spring, SQL and React questions." },
  3: { title: "Hard Mode", difficulty: "Hard", desc: "Tricky output and internals." },
  4: { title: "Advanced", difficulty: "Advanced", desc: "Deep concepts and complexity." },
  5: { title: "Final Boss", difficulty: "Mixed", desc: "Everything together. Clear it to be the champ." },
};

export default function Levels() {
  const navigate = useNavigate();
  const name = getProfile();

  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(1);

  // Load progress from the backend
  useEffect(() => {
    if (!name) return;
    getPlayerProgress(name)
      .then((p) => {
        setProgress(p);
        setSelected(p.highestUnlocked);
      })
      .catch((e) => setError(e.message));
  }, [name]);

  // Not logged in: back to login
  if (!name) return <Navigate to="/" replace />;

  function playLevel(id) {
    setCurrentLevel(id);
    navigate("/create");
  }

  function logout() {
    clearProfile();
    navigate("/", { replace: true });
  }

  const levels = progress?.levels ?? [];
  const current = levels.find((l) => l.level === selected);
  const cleared = progress?.clearedCount ?? 0;

  return (
    <div className="db-root">
      <div className="db-grid" />
      <div className="db-scan" />

      <header className="db-nav">
        <div className="db-logo">CODE<span>DUEL</span></div>
        <nav className="db-tabs">
          <button className="db-tab" onClick={() => navigate("/dashboard")}>Play</button>
          <button className="db-tab active">Levels</button>
          <button className="db-tab" onClick={() => navigate("/create")}>Create room</button>
        </nav>
        <div className="db-user">
          <span className="db-avatar">{name[0].toUpperCase()}</span>
          <div className="db-user-text">
            <b>{name}</b>
            <small>LEVEL {String(progress?.highestUnlocked ?? 1).padStart(2, "0")}</small>
          </div>
          <button className="db-logout" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="db-body lv-body">
        <aside className="db-side">
          <p className="db-kicker-small">OPS / 002</p>
          <h3 className="db-side-title">LEVEL<br />MAP</h3>

          <div className="db-side-foot">
            <span>Progress</span>
            <div className="db-bar">
              <i style={{ width: `${(cleared / 5) * 100}%` }} />
            </div>
            <small>{cleared} of 5 levels cleared</small>
          </div>
        </aside>

        <section className="lv-list">
          <p className="db-kicker">+ CHOOSE YOUR LEVEL</p>
          <h1 className="lv-title">
            PICK THE<br />
            <span>NEXT FIGHT.</span>
          </h1>

          {error && <p className="login-error">{error}</p>}

          {levels.map((lv) => {
            const info = LEVEL_INFO[lv.level];
            const state = lv.cleared ? "done" : lv.unlocked ? "current" : "locked";
            return (
              <button
                key={lv.level}
                className={`lv-row ${state} ${selected === lv.level ? "selected" : ""}`}
                disabled={!lv.unlocked}
                onClick={() => setSelected(lv.level)}
              >
                <span className="lv-num">{lv.level}</span>
                <span className="lv-info">
                  <b>{info.title}</b>
                  <small>{info.difficulty} · {info.desc}</small>
                </span>
                <span className="lv-score">
                  {lv.playerWins}-{lv.rivalWins}
                </span>
                <span className="lv-status">
                  {state === "done" ? "Cleared" : state === "current" ? "Next" : "Locked"}
                </span>
              </button>
            );
          })}
        </section>

        <aside className="db-mission">
          <div className="db-mission-head">
            <span>MISSION SPECIFICATION</span>
            <span className="db-ready">● READY</span>
          </div>

          {current && (
            <>
              <div className="db-hex">{String(current.level).padStart(2, "0")}</div>
              <h2 className="db-mission-title">Level {current.level}</h2>
              <p className="db-mission-sub">{LEVEL_INFO[current.level].title} · {LEVEL_INFO[current.level].difficulty}</p>
              <p className="db-mission-desc">{LEVEL_INFO[current.level].desc}</p>

              <div className="mission-score">
                <div><b>{current.playerWins}</b><small>You</small></div>
                <span>vs</span>
                <div><b>{current.rivalWins}</b><small>Rivals</small></div>
              </div>
              <p className="db-mission-desc">
                {current.cleared
                  ? "Level cleared. Replay it for practice."
                  : `Win ${2 - current.playerWins} more match${2 - current.playerWins === 1 ? "" : "es"} to clear this level.`}
              </p>

              <button
                className="db-play"
                disabled={!current.unlocked}
                onClick={() => playLevel(current.level)}
              >
                <span>LET'S PLAY</span>
                <span className="db-arrow">→</span>
              </button>
            </>
          )}
          <p className="db-foot">Create a room and send the link to your rival.</p>
        </aside>
      </div>
    </div>
  );
}