import axios from "axios";
import { API_BASE_URL } from "../config";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Public auth calls answer 401 for a wrong password etc.; those must show the
// error on the form instead of bouncing the page back to /login.
const PUBLIC_AUTH_PATHS = ["/auth/login", "/auth/forgot-password", "/auth/reset-password", "/customer/auth/register", "/customer/public/"];

export const SESSION_KEYS = ["access_token", "refresh_token", "user", "gold_cart"];

export function clearSessionStorage() {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isPublic = PUBLIC_AUTH_PATHS.some((p) => url.includes(p));
    if (error.response?.status === 401 && !isPublic) {
      clearSessionStorage();
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;