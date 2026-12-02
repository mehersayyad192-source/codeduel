 // Room-wise player name (sessionStorage, per tab)
const key = (code) => `codeduel-name-${code.toUpperCase()}`;

export function saveName(code, name) {
  sessionStorage.setItem(key(code), name);
}

export function getName(code) {
  return sessionStorage.getItem(key(code)) || "";
}

// Profile: stays on this browser after login
const PROFILE_KEY = "codeduel-profile";

export function saveProfile(name) {
  localStorage.setItem(PROFILE_KEY, name);
}

export function getProfile() {
  return localStorage.getItem(PROFILE_KEY) || "";
}

export function clearProfile() {
  localStorage.removeItem(PROFILE_KEY);
}

// Level chosen on the Levels or Dashboard page (used by Create room)
export function setCurrentLevel(level) {
  sessionStorage.setItem("codeduel-current-level", String(level));
}

export function getCurrentLevel() {
  return Number(sessionStorage.getItem("codeduel-current-level")) || 1;
}