 // Room-wise player name (sessionStorage, per tab, so one room keeps one name per tab)
const key = (code) => `codeduel-name-${code.toUpperCase()}`;

export function saveName(code, name) {
  sessionStorage.setItem(key(code), name);
}

export function getName(code) {
  return sessionStorage.getItem(key(code)) || "";
}

// Profile, access token and refresh token: localStorage, so login survives closing the browser.
// Logout clears them. Refresh token renews the access token silently.
const PROFILE_KEY = "codeduel-profile";
const TOKEN_KEY = "codeduel-token";
const REFRESH_KEY = "codeduel-refresh";

export function saveProfile(name, token, refreshToken) {
  localStorage.setItem(PROFILE_KEY, name);
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function getProfile() {
  return localStorage.getItem(PROFILE_KEY) || "";
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY) || "";
}

export function clearProfile() {
  localStorage.removeItem(PROFILE_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

// Level chosen on the Levels or Dashboard page (used by Create room)
export function setCurrentLevel(level) {
  sessionStorage.setItem("codeduel-current-level", String(level));
}

export function getCurrentLevel() {
  return Number(sessionStorage.getItem("codeduel-current-level")) || 1;
}