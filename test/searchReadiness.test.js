import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { mergeSettings } from '../src/utils/mergeSettings.js'
import { structuredData } from '../src/utils/seoMetadata.js'
import { createPublicPageHandler } from '../api/public-page.js'
import { productHtml } from '../src/utils/productHtml.js'
import { routeHtml } from '../src/utils/staticSeo.js'
import { sitemapXml } from '../api/sitemap.js'
import { createSecurityHandler } from '../api/security.js'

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
const settings = mergeSettings(DEFAULT_SITE_SETTINGS, {
  trust: {
    legalName: 'Registered shop',
    registrationNumber: 'REG-123',
    serviceArea: 'Minchinabad',
    googleBusinessProfile: 'https://maps.google.com/?cid=123',
    returnsEnabled: true,
    returnDays: 14,
    shippingEnabled: true,
    shippingRate: 250,
    handlingMin: 1,
    handlingMax: 2,
    transitMin: 2,
    transitMax: 5,
    credentials: { en: '<script>unsafe</script>', ur: 'تصدیق شدہ تفصیل' },
  },
})

test('public HTML contains unique answer content, matching FAQ schema and shared accessible navigation in both languages', async () => {
  const handler = createPublicPageHandler({
    loadTemplate: async () => template,
    siteBase: 'https://shop.example',
    fetcher: async () => ({ ok: true, json: async () => ({ data: settings }) }),
  })
  for (const lang of ['en', 'ur']) {
    const res = response()
    await handler({ method: 'GET', query: { route: 'about', lang } }, res)
    assert.equal(res.code, 200)
    assert.match(res.body, /<header /)
    assert.match(res.body, /<footer /)
    assert.equal((res.body.match(/<main\b/g) || []).length, 1)
    assert.match(res.body, /href="#main-content"/)
    assert.match(res.body, /FAQPage/)
    assert.match(res.body, /REG-123/)
    assert.match(res.body, /\/returns-policy/)
    assert.doesNotMatch(res.body, /<script>unsafe<\/script>/)
    assert.match(res.body, /og:site_name/)
    assert.match(res.body, /og:image:width" content="1200"/)
  }
})

test('confirmed commerce terms appear visibly and in schema; unset terms never invent a merchant promise', () => {
  const product = {
    slug: 'seed',
    name: 'Wheat seed',
    brand: 'Supplier',
    category: 'Seeds',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/seed.png',
    sizes: [{ size: '1 kg', price: 300 }],
  }
  const page = productHtml(product, 'en', 'https://shop.example', settings)
  const offer = page.schema['@graph'].find((row) => row['@type'] === 'Product').offers
  assert.equal(offer.hasMerchantReturnPolicy.merchantReturnDays, 14)
  assert.equal(offer.shippingDetails.shippingRate.value, 250)
  assert.match(page.content, /return window is 14 days/)
  assert.match(page.content, /PKR 250/)
  assert.match(page.content, /srcset=/)
  assert.match(page.content, /<th scope="row">Brand<\/th>/)
  const schema = structuredData({
    settings: DEFAULT_SITE_SETTINGS,
    siteUrl: 'https://shop.example',
    canonical: 'https://shop.example/products/seed',
    product: { name: 'Seed', price: 300 },
  })
  const unset = schema['@graph'].find((row) => row['@type'] === 'Product').offers
  assert.equal(unset.hasMerchantReturnPolicy, undefined)
  assert.equal(unset.shippingDetails, undefined)
  assert.match(routeHtml(template, '/products/seed', 'https://shop.example', page), /<footer /)
})

test('sitemap dates use stored revisions, omit unknown product dates and never publish inactive products', async () => {
  const xml = await sitemapXml({
    base: 'https://shop.example',
    fetcher: async (url) => ({
      ok: true,
      json: async () => ({
        data: url.endsWith('/site-settings')
          ? { pageUpdatedAt: { '/about': '2026-11-10T00:00:00Z' } }
          : [
              { slug: 'known', category: 'Seeds', updatedAt: '2026-11-11T12:00:00Z' },
              { slug: 'unknown' },
              { slug: 'private', isActive: false },
            ],
      }),
    }),
  })
  assert.match(xml, /\/about<\/loc><lastmod>2026-11-10T00:00:00.000Z<\/lastmod>/)
  assert.match(xml, /\/products\/known<\/loc><lastmod>2026-11-11T12:00:00.000Z<\/lastmod>/)
  assert.match(xml, /\/products\/unknown<\/loc><xhtml:link/)
  assert.match(xml, /\/contact<\/loc><xhtml:link/)
  assert.match(xml, /\/products\?category=Seeds<\/loc><xhtml:link/)
  assert.doesNotMatch(xml, /<lastmod>2026-11-16T00:00:00\.000Z<\/lastmod>/)
  assert.doesNotMatch(xml, /\/products\/private/)
})

test('security disclosure uses the configured public contact and correct media type', async () => {
  const res = response()
  await createSecurityHandler({
    fetcher: async () => ({
      ok: true,
      json: async () => ({
        data: { trust: { securityContact: 'https://shop.example/security-contact' } },
      }),
    }),
  })({ method: 'GET' }, res)
  assert.match(res.body, /^Contact: https:\/\/shop.example\/security-contact/)
  assert.match(res.body, /Expires: 2027-05-16/)
  assert.match(res.headers['Content-Type'], /text\/plain/)
  const routes = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url)))
  for (const source of [
    '/shipping-policy',
    '/returns-policy',
    '/ur/shipping-policy',
    '/ur/returns-policy',
  ])
    assert.ok(
      routes.rewrites.some(
        (row) => row.source === source && row.destination.includes('public-page'),
      ),
    )
})
