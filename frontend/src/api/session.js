 // Room-wise player name (sessionStorage, per tab)
const key = (code) => `codeduel-name-${code.toUpperCase()}`;

export function saveName(code, name) {
  sessionStorage.setItem(key(code), name);
}

export function getName(code) {
  return sessionStorage.getItem(key(code)) || "";
}

// Profile and JWT: per tab (sessionStorage), so two players can use one browser
const PROFILE_KEY = "codeduel-profile";
const TOKEN_KEY = "codeduel-token";

export function saveProfile(name, token) {
  sessionStorage.setItem(PROFILE_KEY, name);
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function getProfile() {
  return sessionStorage.getItem(PROFILE_KEY) || "";
}

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || "";
}

export function clearProfile() {
  sessionStorage.removeItem(PROFILE_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

// Level chosen on the Levels or Dashboard page (used by Create room)
export function setCurrentLevel(level) {
  sessionStorage.setItem("codeduel-current-level", String(level));
}

export function getCurrentLevel() {
  return Number(sessionStorage.getItem("codeduel-current-level")) || 1;
}