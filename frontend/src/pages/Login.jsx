 import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, saveProfile } from "../api/session";

const API = "/api/auth";

export default function Login() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [contactType, setContactType] = useState("EMAIL"); // EMAIL or PHONE (register only)
  const [contact, setContact] = useState("");
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getProfile()) navigate("/dashboard", { replace: true });
  }, [navigate]);

  async function submit() {
    const clean = name.trim();
    if (!clean || !password) {
      setError("Enter your name and password");
      return;
    }
    if (mode === "register" && !contact.trim()) {
      setError(contactType === "EMAIL"
        ? "Enter your email. It is used to reset your password."
        : "Enter your phone number. It is used to reset your password.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const body = { name: clean, password };
      if (mode === "register") {
        if (contactType === "EMAIL") body.email = contact.trim();
        else body.phone = contact.trim().replace(/[\s-]/g, "");
      }

      const res = await fetch(`${API}/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || (res.status === 401 ? "Wrong name or password" : "Something went wrong"));
        return;
      }

      saveProfile(data.name, data.token);
      navigate("/dashboard", { replace: true });
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    } finally {
      setBusy(false);
    }
  }

  function onKey(e) {
    if (e.key === "Enter") submit();
  }

  return (
    <div className="db-root login-root">
      <div className="db-grid" />
      <div className="db-scan" />

      <div className="login-wrap">
        <div className="login-brand">CODE<span>DUEL</span></div>
        <p className="db-kicker">+ 1V1 QUIZ BATTLE</p>
        <h1 className="login-title">
          ENTER THE<br />
          <span>ARENA.</span>
        </h1>
        <p className="login-sub">
          {mode === "login" ? "Log in to continue." : "Create your player account."}
        </p>

        <div className="login-box">
          <label className="db-label" htmlFor="pname">NAME</label>
          <input
            id="pname"
            className="login-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={onKey}
            placeholder="3-20 letters, digits or _"
            maxLength={20}
            autoFocus
          />

          <label className="db-label" htmlFor="ppass">PASSWORD</label>
          <input
            id="ppass"
            type="password"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={onKey}
            placeholder="At least 6 characters"
            maxLength={72}
          />

          {mode === "register" && (
            <>
              <p className="db-label">RESET CODE SENT TO</p>
              <div className="contact-choice" role="radiogroup" aria-label="Reset code channel">
                <button
                  type="button"
                  className={`contact-opt ${contactType === "EMAIL" ? "on" : ""}`}
                  aria-pressed={contactType === "EMAIL"}
                  onClick={() => { setContactType("EMAIL"); setContact(""); }}
                >
                  Email
                </button>
                <button
                  type="button"
                  className={`contact-opt ${contactType === "PHONE" ? "on" : ""}`}
                  aria-pressed={contactType === "PHONE"}
                  onClick={() => { setContactType("PHONE"); setContact(""); }}
                >
                  Phone
                </button>
              </div>

              <label className="db-label" htmlFor="pcontact">
                {contactType === "EMAIL" ? "EMAIL" : "PHONE (with country code, e.g. +91)"}
              </label>
              <input
                id="pcontact"
                className="login-input"
                type={contactType === "EMAIL" ? "email" : "tel"}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                onKeyDown={onKey}
                placeholder={contactType === "EMAIL" ? "you@example.com" : "+91 98765 43210"}
                maxLength={120}
              />
              {contactType === "PHONE" && (
                <p className="login-sub">Phone reset SMS is coming soon. Email is the working option now.</p>
              )}
            </>
          )}

          <button className="db-play login-btn" onClick={submit} disabled={busy}>
            <span>{busy ? "PLEASE WAIT..." : mode === "login" ? "LOG IN" : "CREATE ACCOUNT"}</span>
            <span className="db-arrow">→</span>
          </button>

          <button
            className="db-logout login-switch"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "New player? Create an account" : "Already have an account? Log in"}
          </button>

          {mode === "login" && (
            <button className="db-logout login-switch" onClick={() => navigate("/forgot")}>
              Forgot password?
            </button>
          )}

          {error && <p className="login-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}