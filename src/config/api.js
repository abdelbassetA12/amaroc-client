// Set VITE_API_URL to the backend origin (for example https://your-api.onrender.com).
// Both https://host and https://host/api are accepted.
const configuredUrl = (import.meta.env.VITE_API_URL || "").trim();
const fallbackUrl = import.meta.env.DEV ? "http://localhost:5000" : "";

if (!configuredUrl && !fallbackUrl) {
  console.error(
    "[SBOY] VITE_API_URL is missing. Set it to your deployed backend URL in the frontend hosting environment."
  );
}

const rawBase = configuredUrl || fallbackUrl;
const normalizedBase = rawBase.replace(/\/+$/, "").replace(/\/api$/i, "");

export const API_BASE = normalizedBase;
export const API_ROOT = normalizedBase ? `${normalizedBase}/api` : "";
export default API_BASE;
