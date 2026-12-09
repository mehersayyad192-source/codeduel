 import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getPlayerProgress } from "../api/rooms";
import { clearProfile, getProfile, setCurrentLevel } from "../api/session";
import ErrorBox from "../components/ErrorBox";
import Spinner from "../components/Spinner";

// Titles and difficulty (display only). Scores and unlocks come from the backend.
const LEVEL_INFO = {
  1: { title: "Warm-up", difficulty: "Easy" },
  2: { title: "Getting Serious", difficulty: "Medium" },
  3: { title: "Hard Mode", difficulty: "Hard" },
  4: { title: "Advanced", difficulty: "Advanced" },
  5: { title: "Final Boss", difficulty: "Mixed" },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const name = getProfile();

  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [mouse, setMouse] = useState({ x: 50, y: 40 });
  const [selected, setSelected] = useState(1);
  const [joinCode, setJoinCode] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Load progress from the backend (player comes from the token)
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

  function handleMove(e) {
    setMouse({
      x: (e.clientX / window.innerWidth) * 100,
      y: (e.clientY / window.innerHeight) * 100,
    });
  }

  function playLevel(id) {
    setCurrentLevel(id);
    navigate("/create");
  }

  // Join a room by its code (same as opening the invite link)
  function joinByCode() {
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      setError("Enter a valid room code");
      return;
    }
    navigate(`/room/${code}`);
  }

  function logout() {
    clearProfile();
    navigate("/", { replace: true });
  }

  const levels = progress?.levels ?? [];
  const current = levels.find((l) => l.level === selected);
  const highest = progress?.highestUnlocked ?? 1;
  const cleared = progress?.clearedCount ?? 0;

  return (
    <div className="db-root" onMouseMove={handleMove}>
      {/* Background: grid moves opposite to the mouse, glow follows the mouse */}
      <div
        className="db-grid"
        aria-hidden="true"
        style={{ translate: `${(mouse.x - 50) * -0.3}px ${(mouse.y - 40) * -0.3}px` }}
      />
      <div className="db-scan" aria-hidden="true" />
      <div className="db-glow" aria-hidden="true" style={{ left: `${mouse.x}%`, top: `${mouse.y}%` }} />

      <header className="db-nav">
        <div className="db-logo">CODE<span>DUEL</span></div>
        <nav className="db-tabs" aria-label="Main">
          <button className="db-tab active" aria-current="page">Play</button>
          <button className="db-tab" onClick={() => navigate("/levels")}>Levels</button>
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

      <div className="db-body">
        <aside className="db-side" aria-label="Menu">
          <p className="db-kicker-small">OPS / 001</p>
          <h3 className="db-side-title">SELECT<br />PROTOCOL</h3>

          <button className="db-proto active" onClick={() => navigate("/levels")}>Levels</button>
          <button className="db-proto" onClick={() => navigate("/create")}>Create room</button>
          <button className="db-proto highlight" onClick={() => navigate("/coding")}>Coding arena</button>
          <button className="db-proto" onClick={logout}>Switch player</button>

          <div className="db-side-foot">
            <span>Progress</span>
            <div className="db-bar" role="progressbar" aria-label="Levels cleared" aria-valuemin={0} aria-valuemax={5} aria-valuenow={cleared}>
              <i style={{ width: `${(cleared / 5) * 100}%` }} />
            </div>
            <small>{cleared} of 5 levels cleared</small>
          </div>
        </aside>

        <section className="db-hero">
          <p className="db-kicker">+ LEVEL PROTOCOL</p>
          <h1 className="db-title">
            CLEAR THE<br />
            <span>LEVELS.</span>
          </h1>
          <p className="db-lead">
            Win 2 matches to clear a level. Every cleared level unlocks the next one.
          </p>

          {error && <ErrorBox message={error} onRetry={retry} />}

          <div className="db-stats">
            <div><b>{cleared}</b><small>Levels cleared</small></div>
            <div><b>5</b><small>Total levels</small></div>
            <div><b>10</b><small>Questions per match</small></div>
          </div>

          {/* Join with a room code, like Ludo: type the code and enter the room */}
          <div className="join-box">
            <label className="db-label" htmlFor="join-code">JOIN WITH CODE</label>
            <div className="join-row">
              <input
                id="join-code"
                className="login-input join-input"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && joinByCode()}
                placeholder="e.g. MDH7YZ"
                maxLength={8}
              />
              <button className="db-play join-btn" onClick={joinByCode}>
                <span>JOIN</span>
                <span className="db-arrow" aria-hidden="true">→</span>
              </button>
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

        <aside className="db-mission" aria-label="Selected level">
          <div className="db-mission-head">
            <span>MISSION SPECIFICATION</span>
            <span className="db-ready">● READY</span>
          </div>

          {!progress && !error && <Spinner label="Loading your progress..." />}

          {current && (
            <>
              <div className="db-hex" aria-hidden="true">{String(current.level).padStart(2, "0")}</div>
              <h2 className="db-mission-title">Level {current.level}</h2>
              <p className="db-mission-sub">
                {LEVEL_INFO[current.level].title} · {LEVEL_INFO[current.level].difficulty}
              </p>

              <div className="mission-score">
                <div><b>{current.playerWins}</b><small>You</small></div>
                <span>vs</span>
                <div><b>{current.rivalWins}</b><small>Rivals</small></div>
              </div>

              <p className="db-mission-desc">
                {current.cleared
                  ? "Level cleared."
                  : `Win ${2 - current.playerWins} more match${2 - current.playerWins === 1 ? "" : "es"} to clear this level.`}
              </p>

              <p className="db-label">SELECT LEVEL</p>
              <div className="db-levels" role="group" aria-label="Choose a level">
                {levels.map((l) => {
                  const state = l.cleared ? "done" : l.unlocked ? "current" : "locked";
                  return (
                    <button
                      key={l.level}
                      className={`db-lv ${state}`}
                      disabled={!l.unlocked}
                      aria-label={`Level ${l.level}${l.cleared ? ", cleared" : l.unlocked ? "" : ", locked"}`}
                      onClick={() => setSelected(l.level)}
                    >
                      {l.level}
                    </button>
                  );
                })}
              </div>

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