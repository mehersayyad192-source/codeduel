 import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPlayerProgress, getReview } from "../api/rooms";
import { getCurrentLevel, getName } from "../api/session";
import { setVoiceOn, speak } from "../voice/speak";
import { sfx } from "../voice/sfx";
import LevelUpOverlay from "../components/LevelUpOverlay";
import ErrorBox from "../components/ErrorBox";
import Spinner from "../components/Spinner";

function verdictClass(r) {
  if (r.margin === 0) return "tie";
  return r.youWon ? "win" : "lose";
}

function verdictText(r) {
  if (r.margin === 0) return "Tie! Both scores are the same";
  return r.youWon
    ? `You were ahead by ${r.margin} point${r.margin > 1 ? "s" : ""}`
    : `So close! You lost by ${r.margin} point${r.margin > 1 ? "s" : ""}`;
}

function voiceLine(r, persona) {
  if (r.margin === 0) return "It's a tie! Next time, you can be the winner.";
  if (r.youWon) {
    return persona === "female"
      ? "You won, baddie! That was amazing."
      : "You won, champ! Well played.";
  }
  return `So close! You lost by ${r.margin} point${r.margin > 1 ? "s" : ""}. Next time, you've got this.`;
}

export default function Result() {
  const { code } = useParams();
  const navigate = useNavigate();
  const name = getName(code);

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [persona, setPersona] = useState("female");
  const [reloadKey, setReloadKey] = useState(0);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [overlayMode, setOverlayMode] = useState("win");
  const [nextLevel, setNextLevel] = useState(0);

  // Retry every 2 seconds while the other player is still playing (409)
  useEffect(() => {
    if (!name) return;
    let cancelled = false;
    let timer;
    setError("");

    async function load() {
      try {
        const d = await getReview(code);
        if (!cancelled) setData(d);
      } catch (e) {
        if (cancelled) return;
        if (e.status === 409) {
          timer = setTimeout(load, 2000);
        } else {
          setError(e.message);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [code, name, reloadKey]);

  // Play the win or lose sound once when the result loads
  useEffect(() => {
    if (!data) return;
    if (data.result.youWon) sfx.win();
    else if (data.result.margin > 0) sfx.lose();
  }, [data]);

  // After the result loads:
  // - Won and the level is now cleared: level-up overlay (jump).
  // - Lost (not a tie): motivational overlay, no jump.
  // Each one shows once per room.
  useEffect(() => {
    if (!data) return;
    const { youWon, margin } = data.result;
    const level = getCurrentLevel();

    if (youWon) {
      if (level >= 5) return;
      const flag = `codeduel-leveled-${code}`;
      if (sessionStorage.getItem(flag)) return;
      let cancelled = false;
      getPlayerProgress()
        .then((p) => {
          const lv = p.levels.find((l) => l.level === level);
          if (!cancelled && lv && lv.cleared) {
            sessionStorage.setItem(flag, "1");
            setOverlayMode("win");
            setNextLevel(level + 1);
            setShowLevelUp(true);
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }

    if (margin > 0) {
      const flag = `codeduel-lost-${code}`;
      if (sessionStorage.getItem(flag)) return;
      sessionStorage.setItem(flag, "1");
      setOverlayMode("lose");
      setNextLevel(level);
      setShowLevelUp(true);
    }
  }, [data, code]);

  if (!name) {
    return (
      <div className="page">
        <div className="card">
          <p className="error">Your name was not found. Join a room from Home.</p>
          <button className="btn" onClick={() => navigate("/")}>Home</button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="card">
          <ErrorBox message={error} onRetry={() => setReloadKey((k) => k + 1)} />
          <button className="btn btn-ghost" onClick={() => navigate("/levels")}>Back to levels</button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page">
        <div className="card">
          <h1 className="title">Getting result</h1>
          <Spinner label="Waiting for the other player..." />
        </div>
      </div>
    );
  }

  const { result, questions } = data;

  function playVoice() {
    setVoiceOn(true);
    speak(voiceLine(result, persona), persona);
  }

    return (
    <div className="db-root result-root">
      <div className="db-grid" aria-hidden="true" />
      <div className="db-scan" aria-hidden="true" />

      <header className="db-nav">
        <div className="db-logo">CODE<span>DUEL</span></div>
        <nav className="db-tabs" aria-label="Main">
          <button className="db-tab" onClick={() => navigate("/dashboard")}>Play</button>
          <button className="db-tab" onClick={() => navigate("/levels")}>Levels</button>
          <button className="db-tab" onClick={() => navigate("/create")}>Create room</button>
          <button className="db-tab" onClick={() => navigate("/coding")}>Coding arena</button>
        </nav>
        <div className="db-user">
          <span className="db-avatar" aria-hidden="true">{name[0].toUpperCase()}</span>
          <div className="db-user-text">
            <b>{name}</b>
            <small>MATCH RESULT</small>
          </div>
        </div>
      </header>

      {showLevelUp && (
        <LevelUpOverlay
          mode={overlayMode}
          newLevel={nextLevel}
          onDone={() => navigate("/levels")}
        />
      )}

      <main className="result-main">
        <section className={`result-hero ${verdictClass(result)}`}>
          <p className="db-kicker">+ MATCH REPORT</p>
          <h1 className="result-title">
            {result.youWon ? "You won!" : result.margin === 0 ? "Tie!" : "Close match"}
          </h1>
          <p className="result-scores">
            <span>{result.youName}</span> <b>{result.you}</b>
            <span className="result-vs">vs</span>
            <b>{result.rival}</b> <span>{result.rivalName}</span>
          </p>
          <div className={`verdict ${verdictClass(result)}`} role="status">{verdictText(result)}</div>

          <div className="voice-row">
            <select
              className="select"
              aria-label="Voice style"
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="neutral">Neutral</option>
            </select>
            <button className="btn btn-ghost" onClick={playVoice}>Play voice</button>
          </div>
        </section>

        <h3 className="section-title result-section">Question review</h3>
        <div className="result-list">
          {questions.map((q) => (
            <div key={q.position} className={`result-q ${q.isCorrect ? "ok" : "bad"}`}>
              <div className="review-top">
                <span className="muted">Q{q.position} · {q.topic}</span>
                <span aria-label={q.isCorrect ? "Correct" : "Wrong"}>{q.isCorrect ? "✓" : "✗"}</span>
              </div>
              <p className="review-q">{q.text}</p>
              <p>
                Your answer:{" "}
                <b>
                  {q.yourAnswer === null
                    ? "Skipped"
                    : `${"ABCD"[q.yourAnswer]}. ${q.options[q.yourAnswer]}`}
                </b>
              </p>
              {!q.isCorrect && (
                <p>
                  Correct answer:{" "}
                  <b>{"ABCD"[q.correctAnswer]}. {q.options[q.correctAnswer]}</b>
                </p>
              )}
              <p className="explain">{q.explanation}</p>
            </div>
          ))}
        </div>

        <button className="btn result-back" onClick={() => navigate("/levels")}>Back to levels</button>
      </main>
    </div>
  );
}