 import { useState } from "react";
import { explainCode } from "../api/coding";

// "Explain my code" button. Shows an AI line-by-line explanation of the student's code.
export default function ExplainPanel({ id, code, language, result }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function explain() {
    setBusy(true);
    setError("");
    setText("");
    try {
      const out = await explainCode(id, code, language, result?.passed ?? null, result?.total ?? null);
      setText(out);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="explain-wrap">
      <button className="btn btn-ghost" onClick={explain} disabled={busy || !code.trim()}>
        {busy ? "AI is reading your code..." : "Explain my code line by line"}
      </button>
      {error && <p className="login-error">{error}</p>}
      {text && (
        <div className="explain-box" role="region" aria-label="AI explanation">
          <p className="db-label">AI EXPLANATION (estimate, may be wrong)</p>
          <div className="explain-text">{text}</div>
        </div>
      )}
    </div>
  );
}