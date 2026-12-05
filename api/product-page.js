import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { mergeSettings } from '../src/utils/mergeSettings.js'
import { readFile } from 'node:fs/promises'
import { routeHtml } from '../src/utils/staticSeo.js'
import { productHtml } from '../src/utils/productHtml.js'
import { escapeHtml, jsonLd, siteOrigin } from '../src/utils/seoMetadata.js'
import { localizedPath } from '../src/utils/localePaths.js'
import { translate } from '../src/i18n/translate.js'

let template
const loadBuiltTemplate = () =>
  (template ||= readFile(new URL('../dist/index.html', import.meta.url), 'utf8').catch((error) => {
    template = null
    throw error
  }))
export function createProductPageHandler({
  fetcher = fetch,
  loadTemplate = loadBuiltTemplate,
  apiBase,
  siteBase,
} = {}) {
  return async function handler(request, response) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.setHeader('Allow', 'GET, HEAD')
      return response.status(405).end()
    }
    const id = request.query.id
    const locale = request.query.lang === 'ur' ? 'ur' : 'en'
    if (typeof id !== 'string' || !id || id.length > 200 || /[/#?\\]/.test(id))
      return response.status(404).end()
    const base = siteOrigin(siteBase || process.env.VITE_SITE_URL)
    const endpoint =
      (
        apiBase ||
        process.env.API_BASE_URL ||
        process.env.VITE_API_BASE_URL ||
        'https://myshop-1sp3.onrender.com/api'
      )
        .replace(/\/+$/, '')
        .replace(/\/api$/i, '') + '/api'
    const path = localizedPath('/products/' + encodeURIComponent(id), locale)
    const t = (value) => translate(value, locale)
    const send = (status, html) => {
      response.setHeader('Content-Type', 'text/html; charset=utf-8')
      return request.method === 'HEAD'
        ? response.status(status).end()
        : response.status(status).send(html)
    }
    let shell
    try {
      shell = await loadTemplate()
      const signal = AbortSignal.timeout(8000)
      // Public requests only: never forward a visitor's authentication or cookies.
      const settingsRequest = fetcher(endpoint + '/site-settings', { signal })
        .then(async (result) => (result.ok ? (await result.json()).data || {} : {}))
        .catch(() => ({}))
      const result = await fetcher(endpoint + '/products/' + encodeURIComponent(id), { signal })
      if (result.status === 404) {
        response.setHeader('Cache-Control', 'public, s-maxage=30')
        response.setHeader('X-Robots-Tag', 'noindex, follow')
        return send(
          404,
          routeHtml(shell, path, base, {
            title: 'Product unavailable',
            description: 'This product could not be found.',
            noIndex: true,
          }),
        )
      }
      if (!result.ok) throw new Error('Product service unavailable')
      const { data: product } = await result.json()
      if (!product || typeof product.name !== 'string' || !Array.isArray(product.sizes))
        throw new Error('Invalid product response')
      if (product.slug && product.slug !== id) {
        response.setHeader(
          'Location',
          localizedPath('/products/' + encodeURIComponent(product.slug), locale),
        )
        response.setHeader('Cache-Control', 'public, s-maxage=300')
        return response.status(308).end()
      }
      const settings = mergeSettings(DEFAULT_SITE_SETTINGS, await settingsRequest)
      const page = productHtml(product, locale, base, settings, {
        pack: request.query.pack,
        quantity: request.query.qty,
      })
      // Reuse the public record on the client so React doesn't replace the
      // already visible product with a loading skeleton or refetch it on entry.
      const bootstrap =
        '<script id="bsc-product-data" type="application/json">' +
        jsonLd(product) +
        '</script><script id="bsc-site-settings" type="application/json">' +
        jsonLd(settings) +
        '</script>'
      const html = routeHtml(shell, path, base, { ...page, locale }).replace(
        '</body>',
        bootstrap + '</body>',
      )
      response.setHeader(
        'Cache-Control',
        'public, max-age=0, s-maxage=60, stale-while-revalidate=120',
      )
      return send(200, html)
    } catch {
      response.setHeader('Cache-Control', 'no-store')
      response.setHeader('Retry-After', '30')
      response.setHeader('X-Robots-Tag', 'noindex, follow')
      const page = {
        title: 'Product unavailable',
        description: 'Product details are temporarily unavailable. Please try again.',
        noIndex: true,
      }
      return send(
        503,
        shell
          ? routeHtml(shell, path, base, page)
          : '<!doctype html><html lang="' +
              locale +
              '"><meta charset="utf-8"><meta name="robots" content="noindex"><title>' +
              escapeHtml(t(page.title)) +
              '</title><body><h1>' +
              escapeHtml(t(page.title)) +
              '</h1><p>' +
              escapeHtml(t(page.description)) +
              '</p><a href="' +
              localizedPath('/products', locale) +
              '">' +
              escapeHtml(t('Back to products')) +
              '</a></body></html>',
      )
    }
  }
}
export default createProductPageHandler()
