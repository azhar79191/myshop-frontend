import { PUBLIC_MEDIA_PAGE_SIZE, publicMediaParams } from '../src/data/publicMedia.js'
import { publicResourceHtml } from '../src/utils/publicResourceHtml.js'
import { policyRoutes } from '../src/data/searchReadiness.js'
import { guidanceHtml, pageGuidance } from '../src/utils/pageGuidance.js'
import { purchaseTerms } from '../src/utils/purchaseTerms.js'
import { catalogLanding } from '../src/utils/catalogSeo.js'
import { readFile } from 'node:fs/promises'
import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { mergeSettings } from '../src/utils/mergeSettings.js'
import { pageMetadata, pageCopy, contentText } from '../src/utils/siteContent.js'
import {
  publicPages,
  escapeHtml,
  jsonLd,
  siteOrigin,
  structuredData,
  canonicalUrl,
} from '../src/utils/seoMetadata.js'
import { localizedPath } from '../src/utils/localePaths.js'
import { routeHtml } from '../src/utils/staticSeo.js'
import { catalogParams, catalogHtml } from '../src/utils/catalogHtml.js'
let template
const loadBuiltTemplate = () =>
  (template ||= readFile(new URL('../dist/index.html', import.meta.url), 'utf8').catch((error) => {
    template = null
    throw error
  }))
export function createPublicPageHandler({
  fetcher = fetch,
  loadTemplate = loadBuiltTemplate,
  apiBase,
  siteBase,
} = {}) {
  return async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.setHeader('Allow', 'GET, HEAD')
      return response.status(405).end()
    }
    const name = request.query.route
    const plain = name === 'home' ? '/' : typeof name === 'string' ? '/' + name : ''
    if (!Object.hasOwn(publicPages, plain)) return response.status(404).end()
    const locale = request.query.lang === 'ur' ? 'ur' : 'en'
    const path = localizedPath(plain, locale)
    let filters
    let mediaFilters
    try {
      filters = plain === '/products' ? catalogParams(request.query) : null
      mediaFilters = plain === '/media' ? publicMediaParams() : null
    } catch {
      response.setHeader('Cache-Control', 'no-store')
      response.setHeader('X-Robots-Tag', 'noindex, follow')
      return response.status(400).end()
    }
    const base = siteOrigin(siteBase || process.env.VITE_SITE_URL)
    const endpoint = (
      apiBase ||
      process.env.API_BASE_URL ||
      process.env.VITE_API_BASE_URL ||
      'https://myshop-1sp3.onrender.com/api'
    ).replace(/\/+$/, '')
    response.setHeader('Content-Type', 'text/html; charset=utf-8')
    let shell
    try {
      shell = await loadTemplate()
      const resource =
        plain === '/'
          ? ['featuredProducts', '/products/featured/list?limit=6']
          : plain === '/brands'
            ? ['brandList', '/brands?limit=50&isActive=true']
            : plain === '/media'
              ? ['gallery', '/media?' + mediaFilters]
              : plain === '/faq'
                ? ['faqs', '/faqs']
                : filters
                  ? ['catalog', '/products?' + filters]
                  : null
      const options = { signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } }
      const [result, resourceResult] = await Promise.all([
        fetcher(endpoint + '/site-settings', options),
        resource ? fetcher(endpoint + resource[1], options).catch(() => null) : null,
      ])
      if (!result.ok) throw new Error('Settings unavailable')
      const data = (await result.json()).data
      if (!data || typeof data !== 'object' || Array.isArray(data))
        throw new Error('Invalid settings')
      const settings = mergeSettings(DEFAULT_SITE_SETTINGS, data)
      const landing = filters ? catalogLanding(filters, settings, locale) : null
      const metadata = landing || pageMetadata(settings, plain, locale)
      const copy = landing
        ? { heading: landing.title, intro: landing.description }
        : pageCopy(settings, plain, locale)
      const text = (value) => escapeHtml(contentText(value, locale, settings))
      let detail = ''
      let emptyCatalog = false
      const publicData = {
        pathname: path,
        query: filters?.toString() || mediaFilters?.toString() || '',
        createdAt: Date.now(),
      }
      if (resource) {
        if (!resourceResult?.ok && plain !== '/') throw new Error('Page content unavailable')
        const result = resourceResult?.ok ? await resourceResult.json() : null
        if (result && Array.isArray(result.data)) {
          if (resource[0] === 'catalog') {
            publicData.catalog = result
            detail = catalogHtml(result, filters, locale, settings)
            emptyCatalog = result.data.length === 0
          } else {
            const resourceData =
              resource[0] === 'gallery'
                ? result.data
                    .slice(0, PUBLIC_MEDIA_PAGE_SIZE)
                    .map(
                      ({
                        _id,
                        category,
                        description,
                        image,
                        isActive,
                        mediaType,
                        poster,
                        title,
                        videoUrl,
                      }) => ({
                        _id,
                        category,
                        description,
                        image,
                        isActive,
                        mediaType,
                        poster,
                        title,
                        videoUrl,
                      }),
                    )
                : result.data
            publicData[resource[0]] = resourceData
            if (resource[0] === 'gallery')
              publicData.galleryPagination = result.pagination || {
                currentPage: 1,
                totalPages: 1,
              }
            detail =
              resource[0] === 'featuredProducts'
                ? catalogHtml(result, new URLSearchParams({ limit: '6' }), locale, settings)
                : publicResourceHtml(resourceData, resource[0], settings, locale)
          }
        } else if (plain !== '/') throw new Error('Invalid page content')
      }
      if (plain === '/services')
        detail = settings.services
          .map(
            (service) =>
              '<section><h2>' +
              text(service.title) +
              '</h2><p>' +
              text(service.description) +
              '</p></section>',
          )
          .join('')
      if (plain === '/contact')
        detail =
          '<p>' +
          text(settings.contact.phone) +
          ' · ' +
          text(settings.contact.email) +
          '</p><dl>' +
          settings.businessHours
            .map((row) => '<dt>' + text(row.day) + '</dt><dd>' + text(row.hours) + '</dd>')
            .join('') +
          '</dl>'
      if (plain === '/about')
        detail =
          '<p>' +
          text(settings.aboutContent.introduction) +
          '</p>' +
          ['mission', 'vision', 'values']
            .map((key) => '<p>' + text(settings.aboutContent[key]) + '</p>')
            .join('')
      const policy = settings.policies[policyRoutes[plain]]
      if (policy)
        detail =
          (policy.updatedAt
            ? '<time datetime="' +
              escapeHtml(policy.updatedAt) +
              '">' +
              escapeHtml(policy.updatedAt.slice(0, 10)) +
              '</time>'
            : '') +
          policy.sections
            .map(
              (section) =>
                '<section><h2>' +
                text(section.title) +
                '</h2><p style="white-space:pre-line">' +
                text(section.body) +
                '</p></section>',
            )
            .join('')
      const noIndex =
        emptyCatalog ||
        (typeof request.query.search === 'string' && Boolean(request.query.search.trim()))
      const content =
        '<main class="public-page-main"><h1>' +
        escapeHtml(copy.heading) +
        '</h1><p>' +
        escapeHtml(copy.intro) +
        '</p>' +
        detail +
        (['shipping', 'returns'].includes(policyRoutes[plain])
          ? '<ul>' +
            purchaseTerms(settings, locale)
              .map((row) => '<li>' + escapeHtml(row) + '</li>')
              .join('') +
            '</ul>'
          : '') +
        '<p>' +
        escapeHtml(settings.siteName) +
        ' · ' +
        escapeHtml(settings.contact.address) +
        '</p>' +
        guidanceHtml(settings, plain, locale) +
        '</main>'
      const query = new URLSearchParams(
        Object.entries(request.query).filter(([, value]) => typeof value === 'string'),
      )
      const canonical = canonicalUrl(base, path, query.toString())
      const schema = structuredData({
        settings,
        siteUrl: base,
        canonical,
        title: metadata.title,
        description: metadata.description,
        locale,
        faqSchema:
          plain === '/faq'
            ? (publicData.faqs || []).slice(0, 10).map((faq) => ({
                question: contentText(faq.question, locale, settings),
                answer: contentText(faq.answer, locale, settings),
              }))
            : pageGuidance(settings, plain, locale)
                .filter((row) => /[?؟]$/.test(row.heading))
                .map((row) => ({ question: row.heading, answer: row.body })),
      })
      const html = routeHtml(shell, path, base, {
        ...metadata,
        locale,
        settings,
        content,
        schema,
        noIndex,
        canonical,
        search: query.toString(),
      }).replace(
        '</body>',
        '<script id="bsc-site-settings" type="application/json">' +
          jsonLd(settings) +
          '</script><script id="bsc-public-data" type="application/json">' +
          jsonLd(publicData) +
          '</script></body>',
      )
      response.setHeader(
        'Cache-Control',
        noIndex ? 'no-store' : 'public, max-age=0, s-maxage=30, stale-while-revalidate=60',
      )
      return request.method === 'HEAD'
        ? response.status(200).end()
        : response.status(200).send(html)
    } catch {
      response.setHeader('Cache-Control', 'no-store')
      response.setHeader('Retry-After', '30')
      response.setHeader('X-Robots-Tag', 'noindex, follow')
      const html = shell
        ? routeHtml(shell, path, base, {
            title: 'Temporarily unavailable',
            description: 'Please try again shortly.',
            noIndex: true,
          })
        : '<!doctype html><html><meta name="robots" content="noindex"><title>Temporarily unavailable</title><body>Please try again shortly.</body></html>'
      return request.method === 'HEAD'
        ? response.status(503).end()
        : response.status(503).send(html)
    }
  }
}
export default createPublicPageHandler()
