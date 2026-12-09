// Keep services and endpoint helpers on the same API in development and production.
// Set VITE_API_BASE_URL in your .env file for production — never hardcode the backend URL here.
if (!import.meta.env.VITE_API_BASE_URL && !import.meta.env.DEV) {
  console.warn('[config] VITE_API_BASE_URL is not set. API calls may fail in production.')
}
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
