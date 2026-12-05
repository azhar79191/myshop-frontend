import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { createPublicPageHandler } from '../api/public-page.js'
import { publicPages, seoTitle } from '../src/utils/seoMetadata.js'
import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { catalogParams, catalogHtml } from '../src/utils/catalogHtml.js'
import { localizedPath } from '../src/utils/localePaths.js'
import { createNotFoundHandler } from '../api/not-found.js'

const template =
  '<!doctype html><html><head><!-- seo-head --><!-- /seo-head --></head><body><!-- page-content --><!-- /page-content --></body></html>'
const response = () => ({
  headers: {},
  setHeader(key, value) {
    this.headers[key] = value
  },
  status(code) {
    this.code = code
    return this
  },
  send(body) {
    this.body = body
    return this
  },
  end() {},
})
const product = { _id: 'seed', name: 'Wheat <seed>', description: 'Crop seed', sizes: [] }

test('every public page has one heading, unique metadata, reciprocal language URLs and crawlable navigation', async () => {
  const handler = createPublicPageHandler({
    siteBase: 'https://shop.example',
    loadTemplate: async () => template,
    fetcher: async (url) => ({
      ok: true,
      json: async () =>
        url.includes('/products?')
          ? { data: [product], pagination: { currentPage: 1, totalPages: 2 } }
          : url.includes('/site-settings')
            ? { data: DEFAULT_SITE_SETTINGS }
            : { data: [] },
    }),
  })
  for (const locale of ['en', 'ur']) {
    const titles = new Set()
    for (const path of Object.keys(publicPages)) {
      const res = response()
      await handler(
        { method: 'GET', query: { route: path === '/' ? 'home' : path.slice(1), lang: locale } },
        res,
      )
      assert.equal(res.code, 200, `${locale}${path}`)
      assert.equal((res.body.match(/<h1[ >]/g) || []).length, 1)
      const title = res.body.match(/<title>(.*?)<\/title>/)[1]
      assert.ok(!titles.has(title), `duplicate title ${title}`)
      titles.add(title)
      assert.match(res.body, /name="description" content="[^"]+"/)
      assert.ok(res.body.includes(`lang="${locale}"`))
      assert.ok(res.body.includes(`href="${localizedPath('/products', locale)}"`))
      assert.ok(res.body.includes(`href="${localizedPath('/contact', locale)}"`))
      assert.doesNotMatch(res.body, /noindex/)
    }
  }
  assert.equal(seoTitle('About Custom Farm', 'Custom Farm'), 'About Custom Farm')
})

test('catalog HTML escapes names, preserves filters in crawlable pagination, and rejects injected filter shapes', () => {
  const params = catalogParams({ category: 'Seeds', page: '2' })
  const html = catalogHtml(
    { data: [product], pagination: { currentPage: 2, totalPages: 3 } },
    params,
    'ur',
    DEFAULT_SITE_SETTINGS,
  )
  assert.match(html, /href="\/ur\/products\/seed"/)
  assert.match(html, /Wheat &lt;seed&gt;/)
  assert.match(html, /category=Seeds/)
  assert.match(html, /page=3/)
  assert.doesNotMatch(html, /limit=/)
  for (const query of [
    { category: ['Seeds'] },
    { search: { $ne: '' } },
    { page: '-1' },
    { page: '1e99' },
  ])
    assert.throws(() => catalogParams(query))
})

test('search and empty catalogs are excluded from indexing while outages remain temporary', async () => {
  for (const [data, search] of [
    [[], ''],
    [[product], 'seed'],
  ]) {
    const res = response()
    await createPublicPageHandler({
      loadTemplate: async () => template,
      fetcher: async (url) => ({
        ok: true,
        json: async () => (url.includes('/products?') ? { data } : { data: DEFAULT_SITE_SETTINGS }),
      }),
    })({ method: 'GET', query: { route: 'products', lang: 'en', search } }, res)
    assert.equal(res.code, 200)
    assert.match(res.body, /noindex, follow/)
    assert.equal(res.headers['Cache-Control'], 'no-store')
  }
})

test('deployment blocks executable inline scripts, plugins and framing outside the same origin', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  const headers = Object.fromEntries(
    config.headers[0].headers.map(({ key, value }) => [key, value]),
  )
  const policy = headers['Content-Security-Policy']
  assert.match(policy, /script-src 'self' https:\/\/www.googletagmanager.com;/)
  assert.match(policy, /object-src 'none'/)
  assert.match(policy, /frame-ancestors 'self'/)
  assert.match(headers['Strict-Transport-Security'], /max-age=31536000/)
  const entry = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  assert.doesNotMatch(entry, /<script\b(?![^>]*\bsrc=)[^>]*>\s*[^<\s]/i)
  assert.doesNotMatch(entry, /app-starting|visibility:hidden/)
})

test('unknown pages return a real 404 with noindex while admin routes retain the application shell', async () => {
  const res = response()
  await createNotFoundHandler({ loadTemplate: async () => template })({ method: 'GET' }, res)
  assert.equal(res.code, 404)
  assert.equal(res.headers['X-Robots-Tag'], 'noindex, follow')
  assert.match(res.body, /Page Not Found/)
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  assert.equal(config.rewrites.at(-1).destination, '/api/not-found')
  assert.equal(
    config.rewrites.find((route) => route.source === '/admin/:path*').destination,
    '/index.html',
  )
})
