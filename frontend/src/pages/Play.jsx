 import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProgress, getQuestions, getRoom, submitAnswer } from "../api/rooms";
import { getName } from "../api/session";
import { subscribeRoom } from "../api/socket";
import { sfx } from "../voice/sfx";
import ErrorBox from "../components/ErrorBox";
import Spinner from "../components/Spinner";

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
  const [questionsError, setQuestionsError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [progress, setProgress] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const answeredRef = useRef(false);

  const q = questions[index];

  // Load questions (again when the user presses retry)
  useEffect(() => {
    if (!name) return;
    setQuestionsError("");
    getQuestions(code)
      .then(setQuestions)
      .catch((e) => setQuestionsError(e.message));
  }, [code, name, reloadKey]);

  // Reset timer for each new question. Time out sends a skip.
  useEffect(() => {
    if (!q) return;
    answeredRef.current = false;
    let left = q.timeLimit;
    setTimeLeft(left);
    const id = setInterval(() => {
      left -= 1;
      setTimeLeft(left);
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
      // Let the player answer again after the error is cleared
      answeredRef.current = false;
      setSubmitError(e.message);
    } finally {
      setBusy(false);
    }
  }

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

  if (questionsError) {
    return (
      <div className="page">
        <div className="card">
          <ErrorBox
            message={questionsError}
            onRetry={() => setReloadKey((k) => k + 1)}
          />
        </div>
      </div>
    );
  }

  if (waiting) {
    return (
      <div className="page">
        <div className="card">
          <h1 className="title">All questions done!</h1>
          <p className="subtitle">Waiting for the other player. Result is being prepared...</p>
          <p className="rival-panel" role="status" aria-live="polite">{rivalText()}</p>
        </div>
      </div>
    );
  }

  if (!q) {
    return (
      <div className="page">
        <div className="card">
          <Spinner label="Loading questions..." />
        </div>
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

        <div
          className="timer-bar"
          role="progressbar"
          aria-label="Time left for this question"
          aria-valuemin={0}
          aria-valuemax={q.timeLimit}
          aria-valuenow={Math.max(timeLeft, 0)}
        >
          <div className="timer-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="timer-text" role="timer">{Math.max(timeLeft, 0)}s</p>

        <p className="rival-panel" role="status" aria-live="polite">{rivalText()}</p>

        <h2 className="question">{q.text}</h2>

        {submitError && (
          <ErrorBox
            message={submitError}
            retryLabel="Choose again"
            onRetry={() => setSubmitError("")}
          />
        )}

        <div className="options" role="group" aria-label="Answer options">
          {q.options.map((opt, i) => (
            <button
              key={i}
              className="option"
              disabled={busy}
              aria-label={`Option ${"ABCD"[i]}: ${opt}`}
              onClick={() => send(q, i)}
            >
              <span className="letter" aria-hidden="true">{"ABCD"[i]}</span>
              {opt}
            </button>
          ))}
        </div>

        <button
          className="btn btn-ghost"
          disabled={busy}
          aria-label="Skip this question"
          onClick={() => send(q, null)}
        >
          Skip
        </button>
      </div>
    </div>
  );
}