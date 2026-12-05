// Storage can be disabled by browser privacy settings. Public browsing must
// continue, while missing admin credentials are treated as signed out.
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
