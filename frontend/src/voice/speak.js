 let voiceOn = false;

export function setVoiceOn(on) {
  voiceOn = on;
}

export function speak(text, persona = "neutral") {
  if (!voiceOn || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-IN";
  u.rate = 1.05;
  u.pitch = persona === "female" ? 1.3 : persona === "male" ? 0.85 : 1;
  window.speechSynthesis.speak(u);
}