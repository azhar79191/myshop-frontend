import { readProductFilters } from './productFilters.js'

export function readPublicBootstrap(doc = globalThis.document) {
  try {
    const value = JSON.parse(doc?.getElementById('bsc-public-data')?.textContent || 'null')
    if (value?.createdAt && Date.now() - value.createdAt > 120000) return {}
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}
export function initialCatalog(
  filters,
  doc = globalThis.document,
  path = globalThis.location?.pathname,
) {
  const payload = readPublicBootstrap(doc)
  if (
    payload.pathname !== path ||
    !payload.catalog ||
    !Array.isArray(payload.catalog.data) ||
    !payload.catalog.pagination
  )
    return null
  const expected = readProductFilters(new URLSearchParams(payload.query || ''))
  const actual = readProductFilters(new URLSearchParams(filters))
  return JSON.stringify(expected) === JSON.stringify(actual) ? payload.catalog : null
}

// Publish each result immediately. A slow gallery must not hold up settings,
// brands or the first product row.
export const loadPublicResources = (fetchers, publish) =>
  Promise.allSettled(
    Object.entries(fetchers).map(async ([key, fetcher]) => {
      try {
        const response = await fetcher()
        publish(key, { status: 'fulfilled', value: response })
      } catch (reason) {
        publish(key, { status: 'rejected', reason })
      }
    }),
  )
