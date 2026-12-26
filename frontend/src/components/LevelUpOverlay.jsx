import { useEffect, useState } from "react";
import Hero from "./Hero";

const CHARACTERS = [
  { id: "boy", label: "Boy" },
  { id: "girl", label: "Girl" },
];

const MESSAGES = [
  "You can do it!",
  "Level up. Now go get the job.",
  "A project is not enough. Build your skills.",
  "Keep learning. Every level makes you stronger.",
];

// Shown after a level is cleared. Player picks a character, then the hero jumps to the next level.
export default function LevelUpOverlay({ newLevel, onDone }) {
  const [character, setCharacter] = useState(
    () => localStorage.getItem("codeduel-character") || ""
  );
  const [jumping, setJumping] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (character) localStorage.setItem("codeduel-character", character);
  }, [character]);

  function start() {
    setJumping(true);
    const text = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
    setMessage(text);
    if ("speechSynthesis" in window) {
      const msg = new SpeechSynthesisUtterance(text);
      msg.lang = "en-US";
      speechSynthesis.speak(msg);
    }
    setTimeout(onDone, 2500);
  }

  return (
    <div className="lvl-overlay" role="dialog" aria-label="Level up">
      <div className="lvl-card">
        <p className="db-kicker">LEVEL CLEARED</p>
        <h2 className="lvl-title">Level {newLevel} unlocked</h2>

        {!character ? (
          <>
            <p className="login-sub">Choose your character</p>
            <div className="contact-choice">
              {CHARACTERS.map((c) => (
                <button key={c.id} className="contact-opt" onClick={() => setCharacter(c.id)}>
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
            <button className="btn" onClick={start} disabled={jumping}>
              {jumping ? "Going up..." : "Jump to Level " + newLevel}
            </button>
            {message && <p className="lvl-message">{message}</p>}
          </>
        )}
      </div>
    </div>
  );
}