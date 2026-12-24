 import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { getCodingProblem, getCodingProblems, submitCode } from "../api/coding";
import { getProfile } from "../api/session";
import ExplainPanel from "../components/ExplainPanel";
import ErrorBox from "../components/ErrorBox";
import Spinner from "../components/Spinner";

const LANGUAGES = [
  { value: "JAVA", label: "Java" },
  { value: "JAVASCRIPT", label: "JavaScript (Node.js)" },
];

// Coding Arena: /coding lists problems, /coding/:id opens the editor (dashboard style)
export default function Coding() {
  const { id } = useParams();
  const profile = getProfile();
  const navigate = useNavigate();

  if (!profile) return <Navigate to="/" replace />;

  return (
    <div className="db-root code-root">
      <div className="db-grid" aria-hidden="true" />
      <div className="db-scan" aria-hidden="true" />

      <header className="db-nav">
        <div className="db-logo">CODE<span>DUEL</span></div>
        <nav className="db-tabs" aria-label="Main">
          <button className="db-tab" onClick={() => navigate("/dashboard")}>Play</button>
          <button className="db-tab" onClick={() => navigate("/levels")}>Levels</button>
          <button className="db-tab" onClick={() => navigate("/create")}>Create room</button>
          <button className="db-tab active" aria-current="page">Coding arena</button>
        </nav>
        <div className="db-user">
          <span className="db-avatar" aria-hidden="true">{profile[0].toUpperCase()}</span>
          <div className="db-user-text">
            <b>{profile}</b>
            <small>CODING ARENA</small>
          </div>
        </div>
      </header>

      <div className="db-body code-body">
        <aside className="db-side" aria-label="Problems">
          <p className="db-kicker-small">OPS / 004</p>
          <h3 className="db-side-title">PICK A<br />PROBLEM</h3>
          <ProblemList selectedId={id} />
        </aside>

        <section className="code-main">
          {id ? <Solve id={id} /> : <Intro />}
        </section>
      </div>
    </div>
  );
}

function Intro() {
  return (
    <div className="code-card">
      <p className="db-kicker">+ CODING ARENA</p>
      <h1 className="db-title code-title">
        WRITE. RUN.<br /><span>WIN.</span>
      </h1>
      <p className="db-lead">
        Pick a problem on the left. Your program runs in a sandbox against hidden tests, and you see test by test results.
      </p>
    </div>
  );
}

// Left side list of problems (buttons, highlight the selected one)
function ProblemList({ selectedId }) {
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

  if (error) {
    return <ErrorBox message={error} onRetry={() => setReloadKey((k) => k + 1)} />;
  }
  if (!problems) {
    return <Spinner label="Loading problems..." />;
  }

  return (
    <div className="code-list">
      {problems.map((p) => (
        <button
          key={p.id}
          className={`db-proto code-item ${String(p.id) === String(selectedId) ? "active" : ""}`}
          onClick={() => navigate(`/coding/${p.id}`)}
        >
          <span>{p.title}</span>
          <small>{p.points} pt · {p.testCount} tests</small>
        </button>
      ))}
    </div>
  );
}

// Editor and submit for one problem
function Solve({ id }) {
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
      <div className="code-card">
        {error ? (
          <ErrorBox message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        ) : (
          <Spinner label="Loading problem..." />
        )}
      </div>
    );
  }

  return (
    <div className="code-card">
      <p className="db-kicker">+ PROBLEM</p>
      <h1 className="db-title code-title">{problem.title}</h1>
      <p className="login-sub">{problem.points} points · {problem.testCount} hidden tests</p>
      <p className="code-statement">{problem.statement}</p>

      <div className="code-toolbar">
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
      </div>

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
        <button className="btn btn-ghost" onClick={() => setCode(language === "JAVASCRIPT" ? problem.starterCodeJs : problem.starterCode)}>
          Reset code
        </button>
        <button className="btn" onClick={handleSubmit} disabled={busy || !code.trim()}>
          {busy ? "Running on Judge0..." : "Submit code"}
        </button>
      </div>

      {busy && <Spinner label="Running your code on hidden tests..." />}
      {error && <ErrorBox message={error} onRetry={() => setError("")} retryLabel="Dismiss" />}
      {result && <SubmitResult result={result} />}
            <ExplainPanel id={id} code={code} language={language} result={result} />
    </div>
  );
}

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