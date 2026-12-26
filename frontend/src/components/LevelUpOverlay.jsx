 import { useState } from "react";
import Hero from "./Hero";

const CHARACTERS = [
  { id: "boy", label: "Boy" },
  { id: "girl", label: "Girl" },
];

const WIN_MESSAGES = [
  "You can do it!",
  "Level up. Now go get the job.",
  "A project is not enough. Build your skills.",
  "Keep learning. Every level makes you stronger.",
];

const LOSE_MESSAGES = [
  "Next time you will win.",
  "Every loss makes your next win stronger.",
  "Review the answers, then come back ready.",
  "This match is not the end. Your next level is waiting.",
];

// mode "win": character jumps to the next level, with a voice line.
// mode "lose": no jump, a calm motivational line, and a button back to levels.
export default function LevelUpOverlay({ mode = "win", newLevel, onDone }) {
  const isWin = mode === "win";
  const [character, setCharacter] = useState(
    () => localStorage.getItem("codeduel-character") || ""
  );
  const [jumping, setJumping] = useState(false);
  const [message, setMessage] = useState("");

  function pick(id) {
    localStorage.setItem("codeduel-character", id);
    setCharacter(id);
    if (!isWin) {
      const pool = LOSE_MESSAGES;
      setMessage(pool[Math.floor(Math.random() * pool.length)]);
    }
  }

  function start() {
    setJumping(true);
    const text = WIN_MESSAGES[Math.floor(Math.random() * WIN_MESSAGES.length)];
    setMessage(text);
    if ("speechSynthesis" in window) {
      const msg = new SpeechSynthesisUtterance(text);
      msg.lang = "en-US";
      speechSynthesis.speak(msg);
    }
    setTimeout(onDone, 2500);
  }

  return (
    <div className="lvl-overlay" role="dialog" aria-label={isWin ? "Level up" : "Match result"}>
      <div className="lvl-card">
        <p className="db-kicker">{isWin ? "LEVEL CLEARED" : "KEEP GOING"}</p>
        <h2 className="lvl-title">
          {isWin ? `Level ${newLevel} unlocked` : `Level ${newLevel} is still open`}
        </h2>

        {!character ? (
          <>
            <p className="login-sub">Choose your character</p>
            <div className="contact-choice">
              {CHARACTERS.map((c) => (
                <button key={c.id} className="contact-opt" onClick={() => pick(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="lvl-stage">
              <Hero gender={character} jumping={jumping} />
            </div>

            {isWin ? (
              <button className="btn" onClick={start} disabled={jumping}>
                {jumping ? "Going up..." : "Jump to Level " + newLevel}
              </button>
            ) : (
              <button className="btn" onClick={onDone}>
                Back to levels
              </button>
            )}

            {message && <p className="lvl-message">{message}</p>}
          </>
        )}
      </div>
    </div>
  );
}