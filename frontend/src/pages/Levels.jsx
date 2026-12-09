 import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getPlayerProgress } from "../api/rooms";
import { clearProfile, getProfile, setCurrentLevel } from "../api/session";
import ErrorBox from "../components/ErrorBox";
import Spinner from "../components/Spinner";

// Titles and difficulty (display only). Scores and unlocks come from the backend.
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
  const [reloadKey, setReloadKey] = useState(0);

  // Load levels, scores and unlocks from the backend (player comes from the token)
  useEffect(() => {
    if (!name) return;
    setError("");
    getPlayerProgress()
      .then((p) => {
        setProgress(p);
        setSelected(p.highestUnlocked);
      })
      .catch((e) => setError(e.message));
  }, [name, reloadKey]);

  if (!name) return <Navigate to="/" replace />;

  function retry() {
    setError("");
    setReloadKey((k) => k + 1);
  }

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
  const highest = progress?.highestUnlocked ?? 1;

  // done: cleared, current: unlocked but not cleared, locked: not unlocked yet
  function stateOf(lv) {
    if (lv.cleared) return "done";
    if (lv.unlocked) return "current";
    return "locked";
  }

  return (
    <div className="db-root">
      <div className="db-grid" aria-hidden="true" />
      <div className="db-scan" aria-hidden="true" />

      <header className="db-nav">
        <div className="db-logo">CODE<span>DUEL</span></div>
        <nav className="db-tabs" aria-label="Main">
          <button className="db-tab" onClick={() => navigate("/dashboard")}>Play</button>
          <button className="db-tab active" aria-current="page">Levels</button>
          <button className="db-tab" onClick={() => navigate("/create")}>Create room</button>
          <button className="db-tab" onClick={() => navigate("/coding")}>Coding arena</button>
        </nav>
        <div className="db-user">
          <span className="db-avatar" aria-hidden="true">{name[0].toUpperCase()}</span>
          <div className="db-user-text">
            <b>{name}</b>
            <small>LEVEL {String(highest).padStart(2, "0")}</small>
          </div>
          <button className="db-logout" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="db-body lv-body">
        <aside className="db-side" aria-label="Menu">
          <p className="db-kicker-small">OPS / 002</p>
          <h3 className="db-side-title">LEVEL<br />MAP</h3>

          <div className="db-side-foot">
            <span>Progress</span>
            <div className="db-bar" role="progressbar" aria-label="Levels cleared" aria-valuemin={0} aria-valuemax={5} aria-valuenow={cleared}>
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

          {error && <ErrorBox message={error} onRetry={retry} />}
          {!progress && !error && <Spinner label="Loading levels..." />}

          {levels.map((lv) => {
            const info = LEVEL_INFO[lv.level];
            const state = stateOf(lv);
            return (
              <button
                key={lv.level}
                className={`lv-row ${state} ${selected === lv.level ? "selected" : ""}`}
                disabled={!lv.unlocked}
                aria-label={`Level ${lv.level}, ${info.title}, ${state === "done" ? "cleared" : state === "current" ? "next" : "locked"}`}
                aria-pressed={selected === lv.level}
                onClick={() => setSelected(lv.level)}
              >
                <span className="lv-num" aria-hidden="true">{lv.level}</span>
                <span className="lv-info">
                  <b>{info.title}</b>
                  <small>{info.difficulty} · {info.desc}</small>
                </span>
                <span className="lv-score">{lv.playerWins}-{lv.rivalWins}</span>
                <span className="lv-status">
                  {state === "done" ? "Cleared" : state === "current" ? "Next" : "Locked"}
                </span>
              </button>
            );
          })}
        </section>

        <aside className="db-mission" aria-label="Selected level">
          <div className="db-mission-head">
            <span>MISSION SPECIFICATION</span>
            <span className="db-ready">● READY</span>
          </div>

          {current && (
            <>
              <div className="db-hex" aria-hidden="true">{String(current.level).padStart(2, "0")}</div>
              <h2 className="db-mission-title">Level {current.level}</h2>
              <p className="db-mission-sub">
                {LEVEL_INFO[current.level].title} · {LEVEL_INFO[current.level].difficulty}
              </p>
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
                <span className="db-arrow" aria-hidden="true">→</span>
              </button>
            </>
          )}
          <p className="db-foot">Create a room and send the link to your rival.</p>
        </aside>
      </div>
    </div>
  );
}