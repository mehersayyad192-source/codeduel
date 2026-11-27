 import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getQuestions, getRoom, submitAnswer } from "../api/rooms";
import { getName } from "../api/session";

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
  const answeredRef = useRef(false);

  const q = questions[index];

  useEffect(() => {
    if (!name) return;
    getQuestions(code).then(setQuestions).catch((e) => setError(e.message));
  }, [code, name]);

  // Har question par timer reset. Time khatam hone par skip jaisa answer jayega.
  useEffect(() => {
    if (!q) return;
    answeredRef.current = false;
    let left = q.timeLimit;
    setTimeLeft(left);
    const id = setInterval(() => {
      left -= 1;
      setTimeLeft(left);
      if (left <= 0) {
        clearInterval(id);
        send(q, null);
      }
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, questions]);

  // Sab questions de diye, doosra player abhi khel raha hai: room FINISHED hone ka wait
  useEffect(() => {
    if (!waiting) return;
    const id = setInterval(async () => {
      try {
        const room = await getRoom(code);
        if (room.status === "FINISHED") navigate(`/room/${code}/result`);
      } catch {
        // network glitch, agli poll mein dobara try hoga
      }
    }, 2000);
    return () => clearInterval(id);
  }, [waiting, code, navigate]);

  async function send(question, option) {
    if (answeredRef.current || !question) return;
    answeredRef.current = true;
    setBusy(true);
    try {
      const res = await submitAnswer(code, name, question.position, option);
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

  if (!name) {
    return (
      <div className="page">
        <div className="card">
          <p className="error">Tumhara naam nahi mila. Home se naya room join karo.</p>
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
          <h1 className="title">Sab questions khatam!</h1>
          <p className="subtitle">Doosre player ka wait karo, result ban raha hai...</p>
        </div>
      </div>
    );
  }

  if (!q) {
    return (
      <div className="page">
        <div className="card"><p className="subtitle">Questions load ho rahe hain...</p></div>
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
