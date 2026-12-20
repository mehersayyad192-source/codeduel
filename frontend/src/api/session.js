 // Room-wise player name (sessionStorage, per tab)
const key = (code) => `codeduel-name-${code.toUpperCase()}`;

export function saveName(code, name) {
  sessionStorage.setItem(key(code), name);
}

export function getName(code) {
  return sessionStorage.getItem(key(code)) || "";
}

// Profile, access token and refresh token: per tab (sessionStorage)
const PROFILE_KEY = "codeduel-profile";
const TOKEN_KEY = "codeduel-token";
const REFRESH_KEY = "codeduel-refresh";

export function saveProfile(name, token, refreshToken) {
  sessionStorage.setItem(PROFILE_KEY, name);
  sessionStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) sessionStorage.setItem(REFRESH_KEY, refreshToken);
}

export function getProfile() {
  return sessionStorage.getItem(PROFILE_KEY) || "";
}

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || "";
}

export function getRefreshToken() {
  return sessionStorage.getItem(REFRESH_KEY) || "";
}

export function clearProfile() {
  sessionStorage.removeItem(PROFILE_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

// Level chosen on the Levels or Dashboard page (used by Create room)
export function setCurrentLevel(level) {
  sessionStorage.setItem("codeduel-current-level", String(level));
}

export function getCurrentLevel() {
  return Number(sessionStorage.getItem("codeduel-current-level")) || 1;
}