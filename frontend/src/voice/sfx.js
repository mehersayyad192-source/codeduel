 // Short sound effects made with the Web Audio API (no audio files needed)
let ctx = null;
let enabled = true;
let master = 1.0;

export function setSoundOn(on) {
  enabled = on;
}

export function setVolume(v) {
  master = Math.max(0, Math.min(1, v));
}

// Creates the context once. Browsers keep it suspended until a user gesture.
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

// Call this on the first user click/keypress anywhere (see Interactions.jsx)
export function unlockAudio() {
  const a = audio();
  if (a.state === "suspended") a.resume();
}

// One tone: frequency in Hz, duration in seconds, optional start delay
function tone(freq, dur = 0.15, delay = 0, type = "sine", volume = 0.3) {
  if (!enabled) return;
  const a = audio();
  if (a.state === "suspended") a.resume();
  const osc = a.createOscillator();
  const gain = a.createGain();
  const level = Math.min(1, volume * master * 2.5);
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(level, a.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, a.currentTime + delay + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(a.currentTime + delay);
  osc.stop(a.currentTime + delay + dur);
}

export const sfx = {
  // hover: () => tone(1500, 0.05, 0, "sine", 0.15),
    hover: () => tone(1500, 0.06, 0, "sine", 0.35),
  click: () => tone(660, 0.1, 0, "square", 0.25),
  back: () => {
    tone(480, 0.12, 0, "triangle", 0.3);
    tone(360, 0.14, 0.08, "triangle", 0.3);
  },
  correct: () => {
    tone(523, 0.12, 0, "triangle", 0.35);
    tone(659, 0.12, 0.1, "triangle", 0.35);
    tone(784, 0.2, 0.2, "triangle", 0.35);
  },
  wrong: () => {
    tone(220, 0.25, 0, "sawtooth", 0.3);
    tone(180, 0.3, 0.15, "sawtooth", 0.3);
  },
  tick: () => tone(1000, 0.04, 0, "square", 0.2),
  win: () => {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, i * 0.12, "triangle", 0.4));
  },
  lose: () => {
    [392, 330, 262].forEach((f, i) => tone(f, 0.3, i * 0.2, "triangle", 0.35));
  },
};