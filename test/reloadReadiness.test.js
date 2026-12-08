import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  loadPublicResources,
  initialCatalog,
  readPublicBootstrap,
} from '../src/utils/publicBootstrap.js'
import { readProductFilters } from '../src/utils/productFilters.js'
import { catalogLanding } from '../src/utils/catalogSeo.js'
import { metadataDescription, publicPages } from '../src/utils/seoMetadata.js'
import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { createPublicPageHandler } from '../api/public-page.js'
import { createProductPageHandler } from '../api/product-page.js'
import { inspectHtml } from '../scripts/recheck-site.mjs'
import { readAuthValue, clearAuthValues } from '../src/utils/authStorage.js'

test('blocked browser storage does not break public requests or pretend an admin is signed in', () => {
  const blocked = {
    getItem() {
      throw Error('Storage denied')
    },
    removeItem() {
      throw Error('Storage denied')
    },
  }
  assert.equal(readAuthValue('adminToken', blocked), null)
  assert.doesNotThrow(() => clearAuthValues(blocked))
})

const template =
  '<html><head><!-- seo-head --><!-- /seo-head --></head><body><!-- page-content --><!-- /page-content --></body></html>'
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
  end() {
    return this
  },
})
const product = {
  _id: 'seed',
  slug: 'wheat-seed',
  name: 'Wheat seed',
  description: 'Wheat seed for planting.',
  brand: 'Supplier',
  sizes: [{ size: '1 kg', price: 400 }],
}
const fetcher = async (url) => ({
  ok: true,
  status: 200,
  json: async () => ({
    data: url.includes('/site-settings')
      ? DEFAULT_SITE_SETTINGS
      : url.includes('/products/wheat-seed')
        ? product
        : url.includes('/brands?')
          ? [{ name: 'Supplier', description: 'Seed supplier' }]
          : url.includes('/media?')
            ? [{ title: 'Shop photograph', image: 'https://example.com/shop.png' }]
            : [product],
    pagination: { currentPage: 1, totalPages: 3, totalItems: 30, itemsPerPage: 12 },
  }),
})

test('every public server route passes the shared HTML readiness checks in English and Urdu', async () => {
  const handler = createPublicPageHandler({
    fetcher,
    loadTemplate: async () => template,
    siteBase: 'https://shop.example',
  })
  for (const locale of ['en', 'ur'])
    for (const path of Object.keys(publicPages)) {
      const res = response()
      await handler(
        { method: 'GET', query: { route: path === '/' ? 'home' : path.slice(1), lang: locale } },
        res,
      )
      assert.equal(res.code, 200, locale + path)
      const url =
        'https://shop.example' +
        (locale === 'ur' ? '/ur' : '') +
        (path === '/' && locale === 'ur' ? '' : path)
      const failed = inspectHtml(res.body, url).checks.filter((row) => !row.passed)
      assert.deepEqual(failed, [], locale + path)
      assert.match(res.body, /data-server-page=/)
      assert.match(res.body, /id="bsc-public-data"/)
    }
  for (const locale of ['en', 'ur']) {
    const res = response()
    await createProductPageHandler({
      fetcher,
      loadTemplate: async () => template,
      siteBase: 'https://shop.example',
    })({ method: 'GET', query: { id: 'wheat-seed', lang: locale } }, res)
    assert.equal(res.code, 200)
    const url = 'https://shop.example' + (locale === 'ur' ? '/ur' : '') + '/products/wheat-seed'
    assert.deepEqual(
      inspectHtml(res.body, url).checks.filter((row) => !row.passed),
      [],
    )
    assert.match(res.body, /id="bsc-site-settings"/)
  }
})

test('catalogue records and filter state survive refresh without seeding another category or stale response', async () => {
  const res = response()
  await createPublicPageHandler({ fetcher, loadTemplate: async () => template })(
    { method: 'GET', query: { route: 'products', category: 'Seeds' } },
    res,
  )
  const serialized = res.body.match(
    /id="bsc-public-data" type="application\/json">([^<]+)<\/script>/,
  )[1]
  const doc = { getElementById: () => ({ textContent: serialized }) }
  const seeded = initialCatalog(
    readProductFilters(new URLSearchParams('category=Seeds')),
    doc,
    '/products',
  )
  assert.equal(seeded.data[0].name, 'Wheat seed')
  assert.equal(
    initialCatalog(
      readProductFilters(new URLSearchParams('category=Fertilizers')),
      doc,
      '/products',
    ),
    null,
  )
  assert.equal(
    initialCatalog(readProductFilters(new URLSearchParams('category=Seeds')), doc, '/ur/products'),
    null,
  )
  const stale = {
    getElementById: () => ({
      textContent: JSON.stringify({ createdAt: Date.now() - 180000, catalog: seeded }),
    }),
  }
  assert.deepEqual(readPublicBootstrap(stale), {})
})

test('a stalled resource does not block publishing settings and fast catalogue data', async () => {
  let finish
  const slow = new Promise((resolve) => {
    finish = resolve
  })
  const published = []
  const pending = loadPublicResources(
    {
      settings: async () => 'settings',
      gallery: () => slow,
      brands: async () => 'brands',
      broken: async () => {
        throw Error('offline')
      },
    },
    (key, result) => published.push({ key, status: result.status }),
  )
  await new Promise((resolve) => setImmediate(resolve))
  assert.deepEqual(published.map((row) => row.key).sort(), ['brands', 'broken', 'settings'])
  finish('gallery')
  await pending
  assert.equal(published.at(-1).key, 'gallery')
  assert.equal(published.find((row) => row.key === 'broken').status, 'rejected')
})

test('pagination has distinct bilingual titles and descriptions remain readable and bounded', () => {
  assert.match(catalogLanding('?page=2', DEFAULT_SITE_SETTINGS).title, /Page 2/)
  assert.match(
    catalogLanding('?category=Seeds&page=3', DEFAULT_SITE_SETTINGS, 'ur').title,
    /صفحہ 3/,
  )
  const short = metadataDescription(
    'Wheat seed',
    'Compare packs and ask our team about current stock and prices before ordering.',
  )
  assert.ok(short.length >= 70 && short.length <= 160)
  assert.match(short, /^Wheat seed/)
  assert.ok(metadataDescription('Long description '.repeat(100)).length <= 160)
})

test('startup preserves useful server HTML without registering a service worker', async () => {
  const [entry, main, config] = await Promise.all(
    ['../index.html', '../src/main.jsx', '../vite.config.js'].map((path) =>
      readFile(new URL(path, import.meta.url), 'utf8'),
    ),
  )
  assert.doesNotMatch(entry, /app-starting|visibility:hidden/)
  assert.doesNotMatch(entry, /rel=["']manifest["']/)
  assert.match(main, /bsc-site-settings/)
  assert.doesNotMatch(config, /VitePWA|vite-plugin-pwa|workbox/i)
  assert.doesNotMatch(main, /serviceWorker\.register/)
})
