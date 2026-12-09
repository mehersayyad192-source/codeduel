 import { useEffect } from "react";
import { sfx, unlockAudio } from "../voice/sfx";

const TILT_SELECTOR =
  ".db-card, .db-mission, .db-side, .lv-row, .create-row, .level-card, .stat-card, .login-box";

// Users who turn off motion in their OS get no tilt effect (sound still works)
function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Global interactions for every page:
// - audio unlock on the first click or key press
// - hover sound and click sound
// - 3D tilt and glow (skipped when reduced motion is on)
export default function Interactions() {
  useEffect(() => {
    let lastHovered = null;

    function onFirstGesture() {
      unlockAudio();
      document.removeEventListener("pointerdown", onFirstGesture);
      document.removeEventListener("keydown", onFirstGesture);
    }

    function onOver(e) {
      const el = e.target.closest(
        "button, .db-card, .lv-row, .db-lv, .db-proto, .db-tab, .option"
      );
      if (el && el !== lastHovered) {
        lastHovered = el;
        sfx.hover();
      }
      if (!el) lastHovered = null;
    }

    function onClick(e) {
      const btn = e.target.closest("button");
      if (!btn) return;
      const text = btn.textContent.toLowerCase();
      if (
        text.includes("back") ||
        text.includes("dashboard") ||
        text.includes("home") ||
        text.includes("levels")
      ) {
        sfx.back();
      } else {
        sfx.click();
      }
    }

    function onMove(e) {
      if (reduceMotion()) return;
      const card = e.target.closest(TILT_SELECTOR);
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotX = (y / rect.height - 0.5) * -10;
      const rotY = (x / rect.width - 0.5) * 10;
      card.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
      card.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
      card.style.setProperty("--my", `${(y / rect.height) * 100}%`);
    }

    function onOut(e) {
      const card = e.target.closest(TILT_SELECTOR);
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = "";
      }
    }

    document.addEventListener("pointerdown", onFirstGesture);
    document.addEventListener("keydown", onFirstGesture);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onFirstGesture);
      document.removeEventListener("keydown", onFirstGesture);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}