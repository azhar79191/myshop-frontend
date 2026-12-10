const events = new Set([
  'product_search',
  'search_no_results',
  'search_suggestion_click',
  'quote_submit',
  'quote_submit_error',
  'whatsapp_click',
  'phone_click',
  'email_click',
  'blog_article_view',
  'blog_category_view',
  'blog_search',
  'blog_whatsapp_click',
  'product_enquiry_click',
])
const placements = new Set(['home', 'catalog', 'product', 'quote', 'contact', 'services', 'other'])
const pending = []
export function journeyEvent(name, values = {}) {
  if (!events.has(name)) return null
  const params = {}
  if (placements.has(values.placement)) params.placement = values.placement
  if (['en', 'ur'].includes(values.locale)) params.locale = values.locale
  for (const key of ['result_count', 'search_length', 'item_count'])
    if (Number.isFinite(values[key]))
      params[key] = Math.max(0, Math.min(100000, Math.trunc(values[key])))
  if (typeof values.has_filters === 'boolean') params.has_filters = values.has_filters
  return { name, params }
}
export function trackJourney(name, values = {}) {
  const event = journeyEvent(name, values)
  if (
    event &&
    typeof window !== 'undefined' &&
    !/^\/admin(?:\/|$)/.test(window.location.pathname)
  ) {
    if (!window.gtag) {
      if (pending.length < 20) pending.push(event)
      return
    }
    try {
      window.gtag('event', event.name, event.params)
    } catch {
      /* Analytics never blocks a customer action. */
    }
  }
}
export function flushJourneyEvents() {
  if (
    typeof window === 'undefined' ||
    !window.gtag ||
    /^\/admin(?:\/|$)/.test(window.location.pathname)
  )
    return
  for (const event of pending.splice(0)) {
    try {
      window.gtag('event', event.name, event.params)
    } catch {
      /* Optional provider. */
    }
  }
}
export const journeyPlacement = (path) => {
  const route = path.replace(/^\/(en|ur)(?=\/|$)/, '') || '/'
  if (route === '/') return 'home'
  if (/^\/products\//.test(route)) return 'product'
  if (/^\/blog\/category\//.test(route)) return 'blog_category'
  if (/^\/blog\//.test(route)) return 'blog_article'
  if (route === '/blog') return 'blog'
  return (
    { '/products': 'catalog', '/quote': 'quote', '/contact': 'contact', '/services': 'services' }[
      route
    ] || 'other'
  )
}
