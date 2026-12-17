import { useEffect, useState } from "react";
import { isMusicOn, setMusicOn, startMusic } from "../voice/music";

// Floating mute/unmute button, shown on every page
export default function MusicToggle() {
  const [on, setOn] = useState(isMusicOn());

  // Browsers allow audio only after a user gesture, so start on the first click or key press
  useEffect(() => {
    if (!isMusicOn()) return;
    function start() {
      startMusic();
      document.removeEventListener("pointerdown", start);
      document.removeEventListener("keydown", start);
    }
    document.addEventListener("pointerdown", start);
    document.addEventListener("keydown", start);
    return () => {
      document.removeEventListener("pointerdown", start);
      document.removeEventListener("keydown", start);
    };
  }, []);

  function toggle() {
    const next = !on;
    setOn(next);
    setMusicOn(next);
  }

  return (
    <button
      className="music-toggle"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Mute background music" : "Unmute background music"}
      title={on ? "Music on (click to mute)" : "Music off (click to play)"}
    >
      <span aria-hidden="true">{on ? "♪" : "✕"}</span>
      <span className="music-label">{on ? "Music on" : "Music off"}</span>
    </button>
  );
}