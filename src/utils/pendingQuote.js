const KEY = 'bsc_pending_quote'
const MAX_AGE = 24 * 60 * 60 * 1000
export function canonicalQuotePayload(payload) {
  return {
    name: payload.name.trim(),
    phone: payload.phone.replace(/[\s()-]/g, ''),
    fulfillment: payload.fulfillment,
    location: payload.fulfillment === 'delivery' ? payload.location.trim() : '',
    items: payload.items
      .map(({ productId, size, quantity }) => ({ productId, size, quantity }))
      .sort((a, b) => a.productId.localeCompare(b.productId) || a.size.localeCompare(b.size)),
  }
}
export async function pendingQuoteAttempt(
  payload,
  { storage, previous, now = Date.now(), cryptoApi = globalThis.crypto } = {},
) {
  const bytes = await cryptoApi.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(JSON.stringify(canonicalQuotePayload(payload))),
  )
  const fingerprint = [...new Uint8Array(bytes)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')
  try {
    storage ??= globalThis.sessionStorage
  } catch {
    /* Unavailable storage. */
  }
  let existing = previous
  try {
    existing = JSON.parse(storage?.getItem(KEY) || 'null') || previous
  } catch {
    /* Storage may be blocked. */
  }
  const valid =
    existing &&
    existing.fingerprint === fingerprint &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
      existing.requestId,
    ) &&
    Number.isFinite(existing.createdAt) &&
    existing.createdAt <= now &&
    now - existing.createdAt < MAX_AGE
  const attempt = valid
    ? existing
    : { fingerprint, requestId: cryptoApi.randomUUID(), createdAt: now }
  try {
    storage?.setItem(KEY, JSON.stringify(attempt))
  } catch {
    /* In-memory retry protection remains available. */
  }
  return attempt
}
export function clearPendingQuote(storage) {
  try {
    const targetStorage = storage || globalThis.sessionStorage
    targetStorage?.removeItem(KEY)
  } catch {
    /* Optional storage. */
  }
}
