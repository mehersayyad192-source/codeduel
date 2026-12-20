 import { useEffect } from "react";
import { sfx, unlockAudio } from "../voice/sfx";

// Every element that should make a hover sound (buttons, cards, rows, nav tabs)
const HOVER_SELECTOR =
  "button, a, .db-card, .lv-row, .db-lv, .db-proto, .db-tab, .option, .contact-opt, .join-box, .create-row";

const TILT_SELECTOR =
  ".db-card, .db-mission, .db-side, .lv-row, .create-row, .level-card, .stat-card, .login-box";

// Users who turn off motion in their OS get no tilt effect (sound still works)
function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Global interactions for every page:
// - audio unlock on the first click or key press
// - hover sound when the pointer ENTERS an interactive element (not on every child)
// - click sound on any button
// - 3D tilt and glow (skipped when reduced motion is on)
export default function Interactions() {
  useEffect(() => {
    let lastHovered = null;

    function onFirstGesture() {
      unlockAudio();
      document.removeEventListener("pointerdown", onFirstGesture);
      document.removeEventListener("keydown", onFirstGesture);
    }

    // Fires once per entry. Moving between children of the same card does not retrigger.
    function onEnter(e) {
      const el = e.target.closest(HOVER_SELECTOR);
      if (!el || el === lastHovered) return;
      if (e.relatedTarget && el.contains(e.relatedTarget)) return;
      lastHovered = el;
      sfx.hover();
    }

    // Leaving the element clears it, so the next entry plays the sound again
    function onLeave(e) {
      const el = e.target.closest(HOVER_SELECTOR);
      if (el && !el.contains(e.relatedTarget)) {
        lastHovered = null;
      }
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

    function onTiltOut(e) {
      const card = e.target.closest(TILT_SELECTOR);
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = "";
      }
    }

    // Capture phase (true) so the listeners see every element, even ones that stop propagation
    document.addEventListener("pointerdown", onFirstGesture);
    document.addEventListener("keydown", onFirstGesture);
    document.addEventListener("pointerover", onEnter, true);
    document.addEventListener("pointerout", onLeave, true);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseout", onTiltOut);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onFirstGesture);
      document.removeEventListener("keydown", onFirstGesture);
      document.removeEventListener("pointerover", onEnter, true);
      document.removeEventListener("pointerout", onLeave, true);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseout", onTiltOut);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}