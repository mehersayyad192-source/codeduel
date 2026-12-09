 import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProgress, getQuestions, getRoom, submitAnswer } from "../api/rooms";
import { getName } from "../api/session";
import { subscribeRoom } from "../api/socket";
import { sfx } from "../voice/sfx";

const POLL_MS = 2000; // fallback if the socket is down

export default function Play() {
  const { code } = useParams();
  const navigate = useNavigate();
  const name = getName(code);

  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(null);
  const answeredRef = useRef(false);

  const q = questions[index];

  // Load all questions once
  useEffect(() => {
    if (!name) return;
    getQuestions(code).then(setQuestions).catch((e) => setError(e.message));
  }, [code, name]);

  // Reset timer for each new question. Time out sends a skip.
  useEffect(() => {
    if (!q) return;
    answeredRef.current = false;
    let left = q.timeLimit;
    setTimeLeft(left);
    const id = setInterval(() => {
      left -= 1;
      setTimeLeft(left);
      // Tick sound in the last 5 seconds
      if (left <= 5 && left > 0) sfx.tick();
      if (left <= 0) {
        clearInterval(id);
        send(q, null);
      }
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, questions]);

  // Rival progress: now, on every socket event, and by polling as a fallback
  useEffect(() => {
    if (!name) return;
    let cancelled = false;

    async function refreshProgress() {
      try {
        const p = await getProgress(code);
        if (!cancelled) setProgress(p);
      } catch {
        // Network glitch, next refresh will retry
      }
    }

    refreshProgress();
    const id = setInterval(refreshProgress, POLL_MS);

    // Real-time: rival answered, or the match finished
    const stop = subscribeRoom(code, (ev) => {
      if (ev.type === "ANSWER_SUBMITTED") refreshProgress();
      if (ev.type === "MATCH_FINISHED") navigate(`/room/${code}/result`);
    });

    return () => {
      cancelled = true;
      clearInterval(id);
      stop();
    };
  }, [code, name, navigate]);

  // After all questions, wait until the room is FINISHED (fallback if the socket missed it)
  useEffect(() => {
    if (!waiting) return;
    const id = setInterval(async () => {
      try {
        const room = await getRoom(code);
        if (room.status === "FINISHED") navigate(`/room/${code}/result`);
      } catch {
        // Network glitch, next poll will retry
      }
    }, 2000);
    return () => clearInterval(id);
  }, [waiting, code, navigate]);

  // Submit answer to the server (player comes from the token)
  async function send(question, option) {
    if (answeredRef.current || !question) return;
    answeredRef.current = true;
    setBusy(true);
    sfx.click();
    try {
      const res = await submitAnswer(code, question.position, option);
      if (res.finished) {
        navigate(`/room/${code}/result`);
        return;
      }
      if (question.position >= questions.length) {
        setWaiting(true);
      } else {
        setIndex((i) => i + 1);
      }
    } catch (e) {
      answeredRef.current = false;
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Builds the rival status line shown in the panel
  function rivalText() {
    const r = progress?.rival;

    if (!r) return "Waiting for rival...";
    if (r.rivalFinished) return "Rival has finished all questions!";
    if (r.rivalAnswered === 0) return `${r.rivalName} has not started yet`;

    const next = r.rivalAnswered + 1;
    let lastLine = "";
    if (r.lastCorrect === true) {
      lastLine = `${r.rivalName} got Q${r.lastPosition} right!`;
    } else if (r.lastCorrect === false) {
      lastLine = `${r.rivalName} missed Q${r.lastPosition}`;
    }

    return `${r.rivalName} is on Q${next}. ${lastLine}`.trim();
  }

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
        <div className="card"><p className="error">{error}</p></div>
      </div>
    );
  }

  if (waiting) {
    return (
      <div className="page">
        <div className="card">
          <h1 className="title">All questions done!</h1>
          <p className="subtitle">Waiting for the other player. Result is being prepared...</p>
          <p className="rival-panel">{rivalText()}</p>
        </div>
      </div>
    );
  }

  if (!q) {
    return (
      <div className="page">
        <div className="card"><p className="subtitle">Loading questions...</p></div>
      </div>
    );
  }

  const pct = Math.max(0, (timeLeft / q.timeLimit) * 100);

  return (
    <div className="page">
      <div className="card wide">
        <div className="play-head">
          <span>Q {q.position}/{questions.length}</span>
          <span className={`badge ${q.level.toLowerCase()}`}>{q.level}</span>
          <span className="muted">{q.topic}</span>
        </div>

        <div className="timer-bar">
          <div className="timer-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="timer-text">{Math.max(timeLeft, 0)}s</p>

        <p className="rival-panel">{rivalText()}</p>

        <h2 className="question">{q.text}</h2>

        <div className="options">
          {q.options.map((opt, i) => (
            <button
              key={i}
              className="option"
              disabled={busy}
              onClick={() => send(q, i)}
            >
              <span className="letter">{"ABCD"[i]}</span>
              {opt}
            </button>
          ))}
        </div>

        <button className="btn btn-ghost" disabled={busy} onClick={() => send(q, null)}>
          Skip
        </button>
      </div>
    </div>
  );
}