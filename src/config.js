// Backend URL: VITE_API_BASE_URL from your local .env wins; otherwise
// `npm run dev` uses the local backend and `npm run build` uses the deployed one.
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? "https://gold-backend-fp6l.onrender.com" : "http://localhost:8000")
).replace(/\/+$/, "");
