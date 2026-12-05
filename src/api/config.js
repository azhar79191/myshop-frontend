// Keep services and endpoint helpers on the same API in development and production.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '/api' : 'https://myshop-1sp3.onrender.com/api')
