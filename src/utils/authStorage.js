// Storage can be disabled by browser privacy settings. Public browsing must
// continue, while missing admin credentials are treated as signed out.
//
// SECURITY NOTE: Tokens are stored in localStorage which is accessible to
// JavaScript running on the page. Ensure the Content-Security-Policy blocks
// inline scripts and untrusted third-party scripts to mitigate XSS risk.
// The admin panel is served under /admin/* with a strict CSP (see vercel.json).
export function readAuthValue(key, storage) {
  try {
    return (storage || globalThis.localStorage)?.getItem(key) || null
  } catch {
    return null
  }
}
export function clearAuthValues(storage) {
  try {
    const target = storage || globalThis.localStorage
    for (const key of ['token', 'adminToken', 'adminUser']) target?.removeItem(key)
  } catch {
    /* No readable session remains when storage is unavailable. */
  }
}
