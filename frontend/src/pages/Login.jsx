 import { useEffect, useState } from "react";
import PasswordInput from "../components/PasswordInput";

import { useNavigate } from "react-router-dom";
import { getProfile, saveProfile } from "../api/session";

const API = "/api/auth";
const RESEND_SECONDS = 60;

export default function Login() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState("login"); // "login", "register", or "verify"
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (getProfile()) navigate("/dashboard", { replace: true });
  }, [navigate]);

  // Resend timer, one second at a time
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function call(path, body) {
    const res = await fetch(`${API}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  function switchMode(next) {
    setMode(next);
    setError("");
    setMessage("");
  }

  async function submit() {
    setError("");
    setMessage("");
    const clean = name.trim();

    // Verify step: name and the 6-digit code only
    if (mode === "verify") {
      if (!/^[0-9]{6}$/.test(code.trim())) {
        setError("Enter the 6-digit code from your email.");
        return;
      }
      setBusy(true);
      try {
        const r = await call("verify-email", { name: clean, code: code.trim() });
        if (!r.ok) {
          setError(r.data.message || "Invalid or expired code");
          return;
        }
        setCode("");
        setPassword("");
        switchMode("login");
        setMessage("Email verified. Log in now.");
      } catch {
        setError("Cannot reach the server. Is the backend running?");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!clean || !password) {
      setError("Enter your name and password");
      return;
    }
    if (mode === "register" && !email.trim()) {
      setError("Enter your email. It is used to verify your account and reset your password.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "register") {
        const r = await call("register", { name: clean, password, email: email.trim() });
        if (!r.ok) {
          setError(r.data.message || "Something went wrong");
          return;
        }
        setCode("");
        setMode("verify");
        setMessage(r.data.message || "We sent a 6-digit code to your email.");
        setCooldown(RESEND_SECONDS);
        return;
      }

      // Login
      const r = await call("login", { name: clean, password });
      if (r.status === 403) {
        // Not verified yet: go straight to the code step
        setMode("verify");
        setMessage(r.data.message || "Verify your email first.");
        return;
      }
      if (!r.ok) {
        setError(r.data.message || (r.status === 401 ? "Wrong name or password" : "Something went wrong"));
        return;
      }
      // saveProfile(r.data.name, r.data.token);
            saveProfile(r.data.name, r.data.token, r.data.refreshToken);
      navigate("/dashboard", { replace: true });
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    setError("");
    if (!name.trim()) {
      setError("Enter your name first.");
      return;
    }
    setBusy(true);
    try {
      const r = await call("resend-verification", { name: name.trim() });
      if (!r.ok) {
        setError(r.data.message || "Could not send a new code");
        return;
      }
      setMessage("A new code was sent. Only the latest code works. Check Spam too.");
      setCooldown(RESEND_SECONDS);
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    } finally {
      setBusy(false);
    }
  }

  function onKey(e) {
    if (e.key === "Enter") submit();
          
  }

  const subtitle = {
    login: "Log in to continue.",
    register: "Create your player account.",
    verify: "Enter the 6-digit code we emailed you.",
  }[mode];

  const buttonLabel = busy
    ? "PLEASE WAIT..."
    : { login: "LOG IN", register: "CREATE ACCOUNT", verify: "VERIFY EMAIL" }[mode];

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
        <p className="login-sub">{subtitle}</p>

        <div className="login-box">
          <label className="db-label" htmlFor="pname">NAME</label>
          <input
            id="pname"
            className="login-input"
            value={name}
            autoComplete="username"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={onKey}
            placeholder="3-20 letters, digits or _"
            maxLength={20}
            autoFocus
          />

          {mode !== "verify" && (
            <>
              <label className="db-label" htmlFor="ppass">PASSWORD</label>
                         <PasswordInput
                id="ppass"
                value={password}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={onKey}
                placeholder="At least 6 characters"
                maxLength={72}
              />
            </>
          )}

          {mode === "register" && (
            <>
              <label className="db-label" htmlFor="pemail">EMAIL (verification and password reset)</label>
              <input
                id="pemail"
                type="email"
                className="login-input"
                value={email}
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={onKey}
                placeholder="you@example.com"
                maxLength={120}
              />
            </>
          )}

          {mode === "verify" && (
            <>
              <label className="db-label" htmlFor="pcode">6-DIGIT CODE</label>
              <input
                id="pcode"
                className="login-input code-input"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                onKeyDown={onKey}
                placeholder="123456"
                maxLength={6}
              />
            </>
          )}

          <button className="db-play login-btn" onClick={submit} disabled={busy}>
            <span>{buttonLabel}</span>
            <span className="db-arrow">→</span>
          </button>

          {mode === "verify" && (
            <button
              className="db-logout login-switch resend-btn"
              onClick={resendCode}
              disabled={busy || cooldown > 0}
            >
              {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
            </button>
          )}

          {mode !== "verify" && (
            <button
              className="db-logout login-switch"
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "New player? Create an account" : "Already have an account? Log in"}
            </button>
          )}

          {mode === "verify" && (
            <button className="db-logout login-switch" onClick={() => switchMode("login")}>
              Back to log in
            </button>
          )}

          {mode === "login" && (
            <button className="db-logout login-switch" onClick={() => navigate("/forgot")}>
              Forgot password?
            </button>
          )}

          {message && <p className="login-sub">{message}</p>}
          {error && <p className="login-error">{error}</p>}
        </div>
      </div>
    </div>
  );
}