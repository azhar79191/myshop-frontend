import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { BLOG_CATEGORIES } from '../src/data/blogData.js'
import { localizedPath } from '../src/utils/localePaths.js'
import { getServiceEntries } from '../src/utils/servicePages.js'
import {
  escapeHtml,
  publicPages,
  siteOrigin,
  languageAlternates,
} from '../src/utils/seoMetadata.js'

export async function sitemapXml({ base, apiBase, fetcher = fetch }) {
  const origin = siteOrigin(base)
  const endpoint =
    (apiBase || 'https://myshop-1sp3.onrender.com/api').replace(/\/+$/, '').replace(/\/api$/i, '') +
    '/api'
  const signal = AbortSignal.timeout(8000)
  const load = async (page) => {
    const response = await fetcher(`${endpoint}/products?page=${page}&limit=50`, { signal })
    if (!response.ok) throw new Error('Product catalogue unavailable for sitemap')
    const result = await response.json()
    if (!Array.isArray(result.data)) throw new Error('Invalid product catalogue response')
    return result
  }
  const [first, settings, blogArticles] = await Promise.all([
    load(1),
    fetcher(`${endpoint}/site-settings`, { signal })
      .then(async (response) => (response.ok ? (await response.json()).data || {} : {}))
      .catch(() => ({})),
    fetcher(`${endpoint}/blog/sitemap`, { signal })
      .then(async (response) => (response.ok ? (await response.json()).data || [] : []))
      .catch(() => []),
  ])
  const totalPages = Math.max(1, Number(first.pagination?.totalPages) || 1)
  if (!Number.isSafeInteger(totalPages) || totalPages > 200)
    throw new Error('Catalogue exceeds sitemap page limit')
  const products = [...first.data]
  for (let page = 2; page <= totalPages; page += 4) {
    const batch = await Promise.all(
      Array.from({ length: Math.min(4, totalPages - page + 1) }, (_, i) => load(page + i)),
    )
    products.push(...batch.flatMap((result) => result.data))
  }
  const validDate = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) return null
    const at = new Date(value)
    return Number.isFinite(at.getTime()) && at.getTime() <= Date.now() ? at.toISOString() : null
  }
  const paths = new Map(
    Object.keys(publicPages).map((path) => [path, validDate(settings.pageUpdatedAt?.[path])]),
  )
  for (const product of products) {
    if (product.isActive === false) continue
    const key = product.slug || product._id
    if (typeof key === 'string' && key.trim())
      paths.set(`/products/${encodeURIComponent(key)}`, validDate(product.updatedAt))
    if (DEFAULT_SITE_SETTINGS.categories.products.includes(product.category))
      paths.set(
        '/products?' + new URLSearchParams({ category: product.category }),
        validDate(settings.pageUpdatedAt?.['/products']),
      )
  }
  for (const { slug } of getServiceEntries(
    Array.isArray(settings.services) ? settings.services : DEFAULT_SITE_SETTINGS.services,
  )) {
    const path = `/services/${slug}`
    paths.set(path, validDate(settings.pageUpdatedAt?.[path]))
  }
  // Blog index and category pages
  paths.set('/blog', null)
  for (const { slug: cat } of BLOG_CATEGORIES) {
    paths.set(`/blog/category/${cat}`, null)
  }
  // Published blog articles
  for (const article of blogArticles) {
    if (typeof article.slug === 'string' && article.slug.trim()) {
      paths.set(
        `/blog/${article.slug}`,
        validDate(article.lastUpdatedAt || article.updatedAt || article.publishedAt),
      )
    }
  }
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
    [...paths]
      .flatMap(([path, modified]) =>
        ['en', 'ur'].map((locale) => {
          const [pathname, search = ''] = path.split('?')
          const alternates = languageAlternates(origin, pathname, search)
            .map(
              ({ language, href }) =>
                '<xhtml:link rel="alternate" hreflang="' +
                language +
                '" href="' +
                escapeHtml(href) +
                '"/>',
            )
            .join('')
          return (
            '<url><loc>' +
            escapeHtml(origin + localizedPath(path, locale)) +
            '</loc>' +
            (modified ? '<lastmod>' + modified + '</lastmod>' : '') +
            alternates +
            '</url>'
          )
        }),
      )
      .join('') +
    '</urlset>'
  )
}

// Warm instances retain a bounded last-known-good response during API outages.
export function createSitemapHandler({ generate = sitemapXml, now = Date.now } = {}) {
  let cached = null
  let pending = null
  const freshFor = 60 * 60 * 1000
  const staleFor = 24 * freshFor
  return async function handler(request, response) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.setHeader('Allow', 'GET, HEAD')
      return response.status(405).end()
    }
    let xml
    let stale = false
    try {
      if (cached && now() - cached.at < freshFor) xml = cached.xml
      else {
        pending ||= generate({
          base: process.env.VITE_SITE_URL,
          apiBase: process.env.API_BASE_URL || process.env.VITE_API_BASE_URL,
        })
        try {
          xml = await pending
          cached = { xml, at: now() }
        } finally {
          pending = null
        }
      }
    } catch {
      if (!cached || now() - cached.at >= staleFor) {
        response.setHeader('Cache-Control', 'no-store')
        response.setHeader('Retry-After', '300')
        return response.status(503).send('Sitemap temporarily unavailable')
      }
      xml = cached.xml
      stale = true
    }
    response.setHeader('Content-Type', 'application/xml; charset=utf-8')
    response.setHeader(
      'Cache-Control',
      stale
        ? 'public, s-maxage=300, stale-while-revalidate=3600'
        : 'public, s-maxage=3600, stale-while-revalidate=86400',
    )
    return request.method === 'HEAD' ? response.status(200).end() : response.status(200).send(xml)
  }
}
export default createSitemapHandler()
