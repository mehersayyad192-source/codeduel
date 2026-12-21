 import { useEffect, useState } from "react";
 import PasswordInput from "../components/PasswordInput";
import { useNavigate } from "react-router-dom";

const API = "/api/auth";
const RESEND_SECONDS = 60;

export default function Forgot() {
  const navigate = useNavigate();
  const [step, setStep] = useState("name"); // "name" or "reset"
  const [name, setName] = useState("");
  const [options, setOptions] = useState(null); // { email: bool, phone: bool }
  const [channel, setChannel] = useState("EMAIL");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Counts down the resend timer, one second at a time
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function post(url, body) {
    const res = await fetch(`${API}/${url}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status}). Please try again.`);
    }
    return data;
  }

  // Step A: find which channels this account has
  async function findAccount() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const clean = name.trim();
      if (!clean) throw new Error("Enter your name");
      const opts = await post("reset-options", { name: clean });
      if (!opts.email && !opts.phone) {
        throw new Error("This account has no email or phone saved. Create a new account with an email.");
      }
      setOptions(opts);
      setChannel(opts.email ? "EMAIL" : "PHONE");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Sends (or resends) the code. Resend reuses the same name and channel.
  async function sendCode(isResend = false) {
    setBusy(true);
    setError("");
    try {
      const data = await post("forgot", { name: name.trim(), channel });
      setMessage(data.message + " Check your inbox and Spam folder.");
      setCode("");
      setStep("reset");
      setCooldown(RESEND_SECONDS);
      if (isResend) setMessage("A new code was sent. Only the latest code works. Check Spam too.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Step B: set the new password with the code (checks before calling the server)
  async function resetPw() {
    setError("");
    if (!/^[0-9]{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code from the email.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      const data = await post("reset", { name: name.trim(), code: code.trim(), newPassword });
      setMessage(data.message);
      setTimeout(() => navigate("/", { replace: true }), 1500);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function goBackToName() {
    setStep("name");
    setOptions(null);
    setCode("");
    setNewPassword("");
    setMessage("");
    setError("");
  }

  return (
    <div className="db-root login-root">
      <div className="db-grid" />
      <div className="db-scan" />

      <div className="login-wrap">
        <div className="login-brand">CODE<span>DUEL</span></div>
        <h1 className="login-title">
          RESET<br />
          <span>PASSWORD.</span>
        </h1>

        <div className="login-box">
          {step === "name" && (
            <>
              <label className="db-label" htmlFor="fname">YOUR NAME</label>
              <input
                id="fname"
                className="login-input"
                value={name}
                autoComplete="off"
                onChange={(e) => { setName(e.target.value); setOptions(null); }}
                placeholder="your player name"
                maxLength={20}
                autoFocus
              />

              {!options && (
                <button className="db-play login-btn" onClick={findAccount} disabled={busy}>
                  <span>{busy ? "CHECKING..." : "CONTINUE"}</span>
                  <span className="db-arrow">→</span>
                </button>
              )}

              {options && (
                <>
                  <p className="db-label">SEND CODE TO</p>
                  <div className="contact-choice">
                    {options.email && (
                      <button
                        type="button"
                        className={`contact-opt ${channel === "EMAIL" ? "on" : ""}`}
                        aria-pressed={channel === "EMAIL"}
                        onClick={() => setChannel("EMAIL")}
                      >
                        Email
                      </button>
                    )}
                    {options.phone && (
                      <button
                        type="button"
                        className={`contact-opt ${channel === "PHONE" ? "on" : ""}`}
                        aria-pressed={channel === "PHONE"}
                        onClick={() => setChannel("PHONE")}
                      >
                        Phone
                      </button>
                    )}
                  </div>
                  {channel === "PHONE" && (
                    <p className="login-sub">Phone SMS is coming soon. Choose Email for now.</p>
                  )}
                  <button className="db-play login-btn" onClick={() => sendCode(false)} disabled={busy}>
                    <span>{busy ? "SENDING..." : "SEND CODE"}</span>
                    <span className="db-arrow">→</span>
                  </button>
                </>
              )}
            </>
          )}

          {step === "reset" && (
            <>
              {message && <p className="login-sub">{message}</p>}

              <label className="db-label" htmlFor="fcode">6-DIGIT CODE</label>
              <input
                id="fcode"
                className="login-input code-input"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                maxLength={6}
                autoFocus
              />

              <label className="db-label" htmlFor="fnewpw">NEW PASSWORD</label>
                            <PasswordInput
                id="fnewpw"
                value={newPassword}
                autoComplete="new-password"
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                maxLength={72}
              />

              <button className="db-play login-btn" onClick={resetPw} disabled={busy}>
                <span>{busy ? "SAVING..." : "RESET PASSWORD"}</span>
                <span className="db-arrow">→</span>
              </button>

              <button
                className="db-logout login-switch resend-btn"
                onClick={() => sendCode(true)}
                disabled={busy || cooldown > 0}
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>

              <button className="db-logout login-switch" onClick={goBackToName} disabled={busy}>
                Change account or channel
              </button>

              <p className="login-sub">Use the latest code only. It expires in 10 minutes.</p>
            </>
          )}

          {error && <p className="login-error">{error}</p>}
          <button className="db-logout login-switch" onClick={() => navigate("/")}>
            Back to login
          </button>
        </div>
      </div>
    </div>
  );
}