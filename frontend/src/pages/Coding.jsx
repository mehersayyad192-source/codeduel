 import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { getCodingProblem, getCodingProblems, submitCode } from "../api/coding";
import { getProfile } from "../api/session";
import ErrorBox from "../components/ErrorBox";
import Spinner from "../components/Spinner";

const LANGUAGES = [
  { value: "JAVA", label: "Java" },
  { value: "JAVASCRIPT", label: "JavaScript (Node.js)" },
];

// Coding Arena: /coding lists problems, /coding/:id opens the editor
export default function Coding() {
  const { id } = useParams();
  const profile = getProfile();

  if (!profile) return <Navigate to="/" replace />;

  return id ? <Solve id={id} /> : <ProblemList />;
}

// Shared page frame with a back button
function Shell({ children }) {
  const navigate = useNavigate();
  return (
    <div className="page">
      <div className="card wide">
        <div className="play-head">
          <button className="btn btn-ghost" onClick={() => navigate("/dashboard")}>Dashboard</button>
          <span className="muted">Coding Arena</span>
        </div>
        {children}
      </div>
    </div>
  );
}

// List of problems
function ProblemList() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setError("");
    getCodingProblems()
      .then(setProblems)
      .catch((e) => setError(e.message));
  }, [reloadKey]);

  return (
    <Shell>
      <h1 className="title">Pick a problem</h1>
      <p className="subtitle">Write a program that reads stdin and prints the answer. Java or JavaScript.</p>

      {error && (
        <ErrorBox message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      )}
      {!problems && !error && <Spinner label="Loading problems..." />}

      {problems?.map((p) => (
        <button key={p.id} className="lv-row" onClick={() => navigate(`/coding/${p.id}`)}>
          <span className="lv-num" aria-hidden="true">{p.id}</span>
          <span className="lv-info">
            <b>{p.title}</b>
            <small>{p.testCount} hidden tests</small>
          </span>
          <span className="lv-score">{p.points} pt</span>
        </button>
      ))}
    </Shell>
  );
}

// Editor and submit for one problem
function Solve({ id }) {
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState("JAVA");
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setError("");
    getCodingProblem(id)
      .then((p) => {
        setProblem(p);
        setCode(p.starterCode);
      })
      .catch((e) => setError(e.message));
  }, [id, reloadKey]);

  // Changing the language loads that language's starter code
  function changeLanguage(next) {
    setLanguage(next);
    setResult(null);
    if (problem) {
      setCode(next === "JAVASCRIPT" ? problem.starterCodeJs : problem.starterCode);
    }
  }

  async function handleSubmit() {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      setResult(await submitCode(id, code, language));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Tab inserts 4 spaces instead of moving focus out of the editor
  function handleTab(e) {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const el = e.target;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    setCode(code.slice(0, start) + "    " + code.slice(end));
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + 4;
    });
  }

  if (!problem) {
    return (
      <Shell>
        {error ? (
          <ErrorBox message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        ) : (
          <Spinner label="Loading problem..." />
        )}
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="title">{problem.title}</h1>
      <p className="subtitle">{problem.points} points · {problem.testCount} hidden tests</p>
      <p className="question">{problem.statement}</p>

      <label className="db-label" htmlFor="lang-select">LANGUAGE</label>
      <select
        id="lang-select"
        className="select"
        value={language}
        onChange={(e) => changeLanguage(e.target.value)}
      >
        {LANGUAGES.map((l) => (
          <option key={l.value} value={l.value}>{l.label}</option>
        ))}
      </select>

      <label className="sr-only" htmlFor="code-editor">Your code</label>
      <textarea
        id="code-editor"
        className="code-editor"
        value={code}
        spellCheck={false}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={handleTab}
      />

      <div className="voice-row">
        <button className="btn btn-ghost" onClick={() => navigate("/coding")}>All problems</button>
        <button className="btn" onClick={handleSubmit} disabled={busy || !code.trim()}>
          {busy ? "Running on Judge0..." : "Submit code"}
        </button>
      </div>

      {busy && <Spinner label="Running your code on hidden tests..." />}
      {error && <ErrorBox message={error} onRetry={() => setError("")} retryLabel="Dismiss" />}
      {result && <SubmitResult result={result} />}
    </Shell>
  );
}

// Test-by-test result (expected output is never shown)
function SubmitResult({ result }) {
  if (result.compileError) {
    return (
      <div className="result-box">
        <div className="verdict lose" role="status">Compile error</div>
        <pre className="result-pre">{result.compileError}</pre>
      </div>
    );
  }

  const allPassed = result.passed === result.total;
  return (
    <div className="result-box">
      <div className={`verdict ${allPassed ? "win" : "lose"}`} role="status">
        {result.passed} / {result.total} tests passed · Score {result.score}
      </div>

      {result.results.map((r) => (
        <div key={r.number} className={`review-card ${r.passed ? "ok" : "bad"}`}>
          <div className="review-top">
            <span className="muted">Test {r.number}</span>
            <span aria-label={r.passed ? "Passed" : "Failed"}>{r.passed ? "✓" : "✗"}</span>
          </div>
          <p className="explain">{r.status}</p>
        </div>
      ))}
    </div>
  );
}