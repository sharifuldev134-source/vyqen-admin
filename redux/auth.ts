export const TOKEN_KEY = "vyqen_admin_token"; // accessToken
export const REFRESH_TOKEN_KEY = "vyqen_admin_refresh_token";
export const USER_KEY = "vyqen_admin_user";

export function saveAuth(data: {
  accessToken: string;
  refreshToken: string;
  user?: unknown;
}) {
  localStorage.setItem(TOKEN_KEY, data.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
  if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getAccessToken() {
  return typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
}
