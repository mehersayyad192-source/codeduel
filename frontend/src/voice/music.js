// Soft ambient background music made with the Web Audio API (no audio files, no copyright issue)
const KEY = "codeduel-music"; // "on" or "off"

let ctx = null;
let master = null;
let timer = null;
let playing = false;
const activeNodes = [];

// Chords (Hz): Am7, Fmaj7, Cmaj7, G6 (soft, slow progression)
const CHORDS = [
  [220, 262, 330, 392],
  [175, 220, 262, 330],
  [262, 330, 392, 494],
  [196, 247, 294, 392],
];

export function isMusicOn() {
  // Default is on: music starts on the first click (browser rule)
  return localStorage.getItem(KEY) !== "off";
}

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// One chord: four soft triangle tones with a slow fade in and out
function playChord(a, freqs, filter) {
  const now = a.currentTime;
  freqs.forEach((f) => {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = "triangle";
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 1.5);
    gain.gain.linearRampToValueAtTime(0, now + 4.5);
    osc.connect(gain).connect(filter);
    osc.start(now);
    osc.stop(now + 4.6);
    activeNodes.push(osc);
  });
}

export function startMusic() {
  if (playing) return;
  const a = audio();
  playing = true;

  master = a.createGain();
  master.gain.setValueAtTime(0, a.currentTime);
  master.gain.linearRampToValueAtTime(0.5, a.currentTime + 2);

  // Lowpass keeps it soft, and a slow LFO makes the tone breathe
  const filter = a.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const lfo = a.createOscillator();
  const lfoGain = a.createGain();
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 250;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  activeNodes.push(lfo);

  filter.connect(master).connect(a.destination);

  let i = 0;
  playChord(a, CHORDS[i], filter);
  timer = setInterval(() => {
    i = (i + 1) % CHORDS.length;
    playChord(a, CHORDS[i], filter);
  }, 4000);
}

export function stopMusic() {
  if (!playing) return;
  playing = false;
  clearInterval(timer);
  timer = null;
  if (master && ctx) {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.8);
  }
  const toStop = activeNodes.splice(0);
  setTimeout(() => {
    toStop.forEach((n) => {
      try { n.stop(); } catch { /* already stopped */ }
    });
    if (master) master.disconnect();
    master = null;
  }, 900);
}

export function setMusicOn(on) {
  localStorage.setItem(KEY, on ? "on" : "off");
  if (on) startMusic();
  else stopMusic();
}