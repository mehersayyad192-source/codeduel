 import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getReview } from "../api/rooms";
import { getName } from "../api/session";
import { setVoiceOn, speak } from "../voice/speak";
import { sfx } from "../voice/sfx";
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
    <div className="page">
      <div className="card wide">
        <h1 className="title">
          {result.youWon ? "You won!" : result.margin === 0 ? "Tie!" : "Close match"}
        </h1>
        <p className="subtitle">
          {result.youName}: {result.you} &nbsp;|&nbsp; {result.rivalName}: {result.rival}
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

        <h3 className="section-title">Question review</h3>
        {questions.map((q) => (
          <div key={q.position} className={`review-card ${q.isCorrect ? "ok" : "bad"}`}>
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

        <button className="btn" onClick={() => navigate("/levels")}>Back to levels</button>
      </div>
    </div>
  );
}