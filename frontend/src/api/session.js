// Room-wise player name (existing)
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

// Level progress, stored per profile name
const progressKey = () => `codeduel-progress-${getProfile()}`;

// Highest level the player can play (starts at 1)
export function getHighestUnlocked() {
  return Number(localStorage.getItem(progressKey())) || 1;
}

// Level chosen on the Levels page (used by the create-room page)
export function setCurrentLevel(level) {
  sessionStorage.setItem("codeduel-current-level", String(level));
}

export function getCurrentLevel() {
  return Number(sessionStorage.getItem("codeduel-current-level")) || 1;
}

// Call after a win on this level: unlocks the next one
export function unlockNext(level) {
  if (level >= getHighestUnlocked()) {
    localStorage.setItem(progressKey(), String(level + 1));
  }
}
