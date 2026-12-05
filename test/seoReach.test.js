import test from 'node:test'
import assert from 'node:assert/strict'
import { createSitemapHandler, sitemapXml } from '../api/sitemap.js'
import { canonicalUrl, languageAlternates } from '../src/utils/seoMetadata.js'
import { routeHtml } from '../src/utils/staticSeo.js'
import { catalogLanding } from '../src/utils/catalogSeo.js'
import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { createPublicPageHandler } from '../api/public-page.js'

const template =
  '<html><head><!-- seo-head --><!-- /seo-head --></head><body><!-- page-content --><!-- /page-content --></body></html>'
const response = () => ({
  headers: {},
  setHeader(k, v) {
    this.headers[k] = v
  },
  status(code) {
    this.code = code
    return this
  },
  send(body) {
    this.body = body
    return this
  },
  end() {
    return this
  },
})

test('translated pages have reciprocal alternatives, matching canonicals and no tracking parameters', () => {
  const links = languageAlternates(
    'https://shop.example',
    '/ur/products',
    '?category=Seeds&page=2&utm_source=ad',
  )
  assert.deepEqual(links, [
    { language: 'en-PK', href: 'https://shop.example/products?page=2&category=Seeds' },
    { language: 'ur-PK', href: 'https://shop.example/ur/products?page=2&category=Seeds' },
    { language: 'x-default', href: 'https://shop.example/products?page=2&category=Seeds' },
  ])
  const html = routeHtml(template, '/ur/contact', 'https://shop.example')
  assert.match(html, /rel="canonical" href="https:\/\/shop.example\/ur\/contact"/)
  assert.match(html, /hreflang="en-PK" href="https:\/\/shop.example\/contact"/)
  assert.match(html, /hreflang="ur-PK" href="https:\/\/shop.example\/ur\/contact"/)
  assert.doesNotMatch(routeHtml(template, '/admin/login', 'https://shop.example'), /hreflang/)
  assert.equal(
    canonicalUrl('https://shop.example', '/ur/products/seed', '?qty=3'),
    'https://shop.example/ur/products/seed',
  )
})
test('curated category landing pages have visible content and metadata in both languages', async () => {
  const handler = createPublicPageHandler({
    siteBase: 'https://shop.example',
    loadTemplate: async () => template,
    fetcher: async (url) => ({
      ok: true,
      json: async () => ({
        data: url.includes('/products?')
          ? [{ slug: 'seed', name: 'Wheat seed' }]
          : DEFAULT_SITE_SETTINGS,
        pagination: { totalPages: 1 },
      }),
    }),
  })
  for (const locale of ['en', 'ur']) {
    const landing = catalogLanding('?category=Seeds', DEFAULT_SITE_SETTINGS, locale)
    assert.ok(landing?.title)
    assert.equal(catalogLanding('?category=Unknown', DEFAULT_SITE_SETTINGS, locale), null)
    assert.equal(
      catalogLanding('?category=Seeds&search=wheat', DEFAULT_SITE_SETTINGS, locale),
      null,
    )
    const res = response()
    await handler(
      { method: 'GET', query: { route: 'products', lang: locale, category: 'Seeds' } },
      res,
    )
    assert.equal(res.code, 200)
    assert.ok(res.body.includes('<h1>' + landing.title + '</h1>'))
    assert.ok(res.body.includes(landing.description))
    assert.doesNotMatch(res.body, /noindex/)
    assert.ok(res.body.includes('/products?category=Seeds'))
  }
})
test('sitemap includes only populated known categories alongside both product languages', async () => {
  const xml = await sitemapXml({
    base: 'https://shop.example',
    fetcher: async () => ({
      ok: true,
      json: async () => ({
        data: [
          { slug: 'seed', category: 'Seeds' },
          { slug: 'other', category: 'Unconfigured' },
        ],
      }),
    }),
  })
  assert.match(xml, /<loc>https:\/\/shop.example\/products\?category=Seeds<\/loc>/)
  assert.match(xml, /<loc>https:\/\/shop.example\/ur\/products\?category=Seeds<\/loc>/)
  assert.doesNotMatch(xml, /category=Unconfigured/)
})
test('sitemap serves bounded last-known-good data, retries outages, and honors HEAD/methods', async () => {
  let time = 0,
    calls = 0,
    offline = false
  const handler = createSitemapHandler({
    now: () => time,
    generate: async () => {
      calls++
      if (offline) throw Error('offline')
      return '<urlset />'
    },
  })
  let res = response()
  await handler({ method: 'GET' }, res)
  assert.equal(res.code, 200)
  res = response()
  await handler({ method: 'HEAD' }, res)
  assert.equal(res.body, undefined)
  assert.equal(calls, 1)
  time = 3600001
  offline = true
  res = response()
  await handler({ method: 'GET' }, res)
  assert.equal(res.code, 200)
  assert.equal(res.body, '<urlset />')
  assert.match(res.headers['Cache-Control'], /s-maxage=300,/)
  time = 86400001
  res = response()
  await handler({ method: 'GET' }, res)
  assert.equal(res.code, 503)
  res = response()
  await handler({ method: 'POST' }, res)
  assert.equal(res.code, 405)
  assert.equal(res.headers.Allow, 'GET, HEAD')
})
test('cold sitemap failures do not advertise an empty catalogue as successful', async () => {
  const handler = createSitemapHandler({
    generate: async () => {
      throw Error('offline')
    },
  })
  const res = response()
  await handler({ method: 'GET' }, res)
  assert.equal(res.code, 503)
  assert.equal(res.headers['Cache-Control'], 'no-store')
})
