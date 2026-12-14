import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { mergeSettings } from '../src/utils/mergeSettings.js'
import { getServiceEntries, serviceRequestPath } from '../src/utils/servicePages.js'
import { contentText } from '../src/utils/siteContent.js'
import { routeHtml } from '../src/utils/staticSeo.js'
import { localizedPath } from '../src/utils/localePaths.js'
import { readFile } from 'node:fs/promises'
import {
  canonicalUrl,
  escapeHtml,
  jsonLd,
  siteOrigin,
  structuredData,
} from '../src/utils/seoMetadata.js'

const DEFAULT_API_BASE = 'https://myshop-1sp3.onrender.com/api'
let template

const loadBuiltTemplate = () =>
  (template ||= readFile(new URL('../dist/index.html', import.meta.url), 'utf8').catch((error) => {
    template = null
    throw error
  }))

const apiEndpoint = (value) => {
  const base = (value || DEFAULT_API_BASE).replace(/\/+$/, '')
  return /\/api$/i.test(base) ? base : `${base}/api`
}

export function createServicePageHandler({
  fetcher = fetch,
  loadTemplate = loadBuiltTemplate,
  apiBase,
  siteBase,
} = {}) {
  return async function handler(request, response) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.setHeader('Allow', 'GET, HEAD')
      return response.status(405).end()
    }

    const locale = request.query.lang === 'ur' ? 'ur' : 'en'
    const slug = request.query.slug
    const base = siteOrigin(siteBase || process.env.VITE_SITE_URL)
    const path = localizedPath(
      `/services/${encodeURIComponent(typeof slug === 'string' ? slug : '')}`,
      locale,
    )
    const endpoint = apiEndpoint(
      apiBase || process.env.API_BASE_URL || process.env.VITE_API_BASE_URL,
    )
    const send = (status, html, cacheControl = 'no-store') => {
      response.setHeader('Content-Type', 'text/html; charset=utf-8')
      response.setHeader('Cache-Control', cacheControl)
      return request.method === 'HEAD'
        ? response.status(status).end()
        : response.status(status).send(html)
    }

    let shell
    try {
      shell = await loadTemplate()
      if (
        typeof slug !== 'string' ||
        slug.length > 220 ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
      ) {
        response.setHeader('X-Robots-Tag', 'noindex, follow')
        return send(
          404,
          routeHtml(shell, '/services', base, {
            title: 'Service not found',
            description: 'This agricultural service could not be found.',
            noIndex: true,
            locale,
          }),
        )
      }

      const settingsResponse = await fetcher(`${endpoint}/site-settings`, {
        signal: AbortSignal.timeout(8000),
        headers: { Accept: 'application/json' },
      })
      if (!settingsResponse.ok) throw new Error('Public service settings unavailable')
      const settingsPayload = await settingsResponse.json()
      const settings = mergeSettings(
        DEFAULT_SITE_SETTINGS,
        settingsPayload?.data && typeof settingsPayload.data === 'object'
          ? settingsPayload.data
          : {},
      )
      const entries = getServiceEntries(settings.services)
      const currentIndex = entries.findIndex((entry) => entry.slug === slug)
      if (currentIndex === -1) {
        response.setHeader('X-Robots-Tag', 'noindex, follow')
        return send(
          404,
          routeHtml(shell, path, base, {
            title: 'Service not found',
            description: 'This agricultural service could not be found.',
            noIndex: true,
            locale,
            settings,
          }),
          'public, s-maxage=30',
        )
      }

      const entry = entries[currentIndex]
      const service = entry.service
      const t = (value) => contentText(value, locale, settings)
      const title = t(service.title)
      const description = t(service.description || service.details || '')
      const related = entries.filter((item) => item.slug !== entry.slug).slice(0, 4)
      const relatedMarkup = related.length
        ? `<section><h2>${escapeHtml(t('Related services'))}</h2><ul>${related
            .map(
              (item) =>
                `<li><a href="${localizedPath(`/services/${item.slug}`, locale)}">${escapeHtml(t(item.service.title))}</a></li>`,
            )
            .join('')}</ul></section>`
        : ''
      const canonical = canonicalUrl(base, path)
      const schema = structuredData({
        settings,
        siteUrl: base,
        canonical,
        title,
        description,
        locale,
      })
      schema['@graph'].push({
        '@type': 'Service',
        '@id': `${canonical}#service`,
        name: title,
        description,
        serviceType: t(service.category || entry.category),
        url: canonical,
        provider: { '@id': `${base}/#business` },
        areaServed: {
          '@type': 'AdministrativeArea',
          name: 'Minchinabad, Bahawalnagar, Punjab, Pakistan',
        },
      })
      const contactPath = localizedPath(serviceRequestPath(service.title), locale)
      const content = `<main class="public-page-main"><nav aria-label="${escapeHtml(t('Breadcrumb'))}"><a href="${localizedPath('/', locale)}">${escapeHtml(t('Home'))}</a> · <a href="${localizedPath('/services', locale)}">${escapeHtml(t('Services'))}</a> · <span>${escapeHtml(title)}</span></nav><article><h1>${escapeHtml(title)}</h1>${description ? `<p>${escapeHtml(description)}</p>` : ''}${service.details ? `<section><h2>${escapeHtml(t('Service details'))}</h2><p style="white-space:pre-line">${escapeHtml(t(service.details))}</p></section>` : ''}<p>${escapeHtml(t(entry.category))}</p><p><a href="${contactPath}">${escapeHtml(t('Request this service'))}</a> · <a href="${localizedPath('/contact', locale)}">${escapeHtml(t('Contact'))}</a></p>${relatedMarkup}</article></main>`
      const html = routeHtml(shell, path, base, {
        title,
        description,
        schema,
        noIndex: false,
        locale,
        settings,
        content,
        canonical,
      }).replace(
        '</body>',
        `<script id="bsc-site-settings" type="application/json">${jsonLd(settings)}</script></body>`,
      )
      return send(200, html, 'public, max-age=0, s-maxage=60, stale-while-revalidate=300')
    } catch {
      response.setHeader('X-Robots-Tag', 'noindex, follow')
      response.setHeader('Retry-After', '30')
      const html = shell
        ? routeHtml(shell, path, base, {
            title: 'Service information temporarily unavailable',
            description: 'Please try again shortly.',
            noIndex: true,
            locale,
          })
        : '<!doctype html><html lang="' +
          locale +
          '"><meta name="robots" content="noindex"><title>Temporarily unavailable</title><body>Please try again shortly.</body></html>'
      return send(503, html)
    }
  }
}

export default createServicePageHandler()
