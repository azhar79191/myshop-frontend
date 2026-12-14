import assert from 'node:assert/strict'
import test from 'node:test'
import { canonicalUrl, openingHours, structuredData, jsonLd } from '../src/utils/seoMetadata.js'
import { routeHtml } from '../src/utils/staticSeo.js'
import { productHtml } from '../src/utils/productHtml.js'
import { sitemapXml } from '../api/sitemap.js'
import { staticSeoPlugin } from '../scripts/static-seo-plugin.js'

test('canonicals consolidate tracking and filters, preserve pagination, and cannot change origin', () => {
  assert.equal(
    canonicalUrl('https://shop.example', '/products', '?page=2&utm_source=test'),
    'https://shop.example/products?page=2',
  )
  assert.equal(
    canonicalUrl('https://shop.example', '/products', '?category=Seeds&page=2'),
    'https://shop.example/products?page=2&category=Seeds',
  )
  assert.equal(
    canonicalUrl('https://shop.example', '/contact', '?utm_source=test'),
    'https://shop.example/contact',
  )
  assert.equal(
    canonicalUrl('https://shop.example', '//other.example'),
    'https://shop.example//other.example',
  )
})

test('schema uses configured business details and excludes unknown zero-price offers', () => {
  const schema = structuredData({
    settings: {
      siteName: 'Custom shop',
      contact: { phone: '12345', address: 'Actual address' },
      businessHours: [{ day: 'Monday - Saturday', hours: '7:00 AM - 7:00 PM' }],
    },
    siteUrl: 'https://shop.example',
    canonical: 'https://shop.example/products/seed',
    title: 'Seed',
    description: 'Description',
    locale: 'ur',
    product: { name: 'Seed' },
  })
  const stores = schema['@graph'].filter((item) => item['@type'] === 'Store')
  assert.equal(stores.length, 1)
  assert.equal(stores[0].telephone, '12345')
  assert.equal(stores[0].address.streetAddress, 'Actual address')
  assert.equal(stores[0].openingHoursSpecification[0].closes, '19:00')
  assert.equal(schema['@graph'].find((item) => item['@type'] === 'WebPage').inLanguage, 'ur-PK')
  const webPage = schema['@graph'].find((item) => item['@type'] === 'WebPage')
  const breadcrumbs = schema['@graph'].find((item) => item['@type'] === 'BreadcrumbList')
  assert.equal(webPage.breadcrumb['@id'], breadcrumbs['@id'])
  assert.equal(
    schema['@graph'].some((item) => item['@type'] === 'Product'),
    false,
  )
  assert.deepEqual(openingHours([{ day: 'Peak Season', hours: '7:00 AM - 7:00 PM' }]), [])
  assert.ok(!jsonLd({ text: '</script><script>alert(1)</script>' }).includes('</script>'))
})

test('build emits linked full English and Urdu page indexes for AI discovery', () => {
  const plugin = staticSeoPlugin()
  plugin.configResolved({ env: { VITE_SITE_URL: 'https://shop.example' } })
  const assets = {}
  plugin.generateBundle.handler.call(
    { emitFile: ({ fileName, source }) => (assets[fileName] = source) },
    {},
    {
      'index.html': {
        source:
          '<html><head><!-- seo-head --><!-- /seo-head --></head><body><!-- page-content --><!-- /page-content --></body></html>',
      },
    },
  )

  assert.match(assets['llms.txt'], /https:\/\/shop\.example\/llms-full\.txt/)
  assert.match(assets['llms-full.txt'], /https:\/\/shop\.example\/about/)
  assert.match(assets['llms-full.txt'], /https:\/\/shop\.example\/ur\/about/)
  assert.match(assets['llms-full.txt'], /https:\/\/shop\.example\/sitemap\.xml/)
})

test('product snippets use real offers and visible customer ratings and reviews', () => {
  const base = 'https://shop.example'
  const product = { name: 'Seed', slug: 'seed', sizes: [{ size: '1 kg', price: 250 }] }
  const offerOnly = productHtml(product, 'en', base).schema['@graph'].find(
    (item) => item['@type'] === 'Product',
  )
  assert.equal(offerOnly.offers.price, 250)
  assert.equal(offerOnly.aggregateRating, undefined)
  assert.equal(offerOnly.review, undefined)

  const ratings = { average: 4.75, count: 4 }
  const page = productHtml({ ...product, ratings }, 'en', base)
  const rated = page.schema['@graph'].find((item) => item['@type'] === 'Product')
  assert.deepEqual(rated.aggregateRating, {
    '@type': 'AggregateRating',
    ratingValue: 4.8,
    reviewCount: 4,
  })
  assert.match(page.content, /4\.8 \/ 5 · 4 Farmer reviews/)

  const schema = structuredData({
    settings: { siteName: 'Shop' },
    siteUrl: base,
    canonical: base + '/products/seed',
    product: {
      name: 'Seed',
      ratings,
      reviews: [
        { name: 'Farmer', message: 'Good germination.', rating: 5 },
        { name: 'Farmer', message: 'Invalid rating.', rating: 6 },
      ],
    },
  })
  const reviewed = schema['@graph'].find((item) => item['@type'] === 'Product')
  assert.equal(reviewed.offers, undefined)
  assert.deepEqual(reviewed.review, [
    {
      '@type': 'Review',
      author: { '@type': 'Person', name: 'Farmer' },
      reviewBody: 'Good germination.',
      reviewRating: { '@type': 'Rating', ratingValue: 5 },
    },
  ])
})

test('built route HTML has matching metadata and visible route content without JavaScript', () => {
  const template =
    '<head><!-- seo-head --><!-- /seo-head --></head><div id="root"><!-- page-content --><!-- /page-content --></div>'
  const page = routeHtml(template, '/contact', 'https://shop.example')
  assert.match(page, /<h1>Contact Bismillah Spray Center<\/h1>/)
  assert.match(page, /rel="canonical" href="https:\/\/shop.example\/contact"/)
  assert.match(routeHtml(template, '/admin/login', 'https://shop.example'), /noindex, follow/)
})

test('sitemap paginates the catalogue, deduplicates product URLs and omits private routes', async () => {
  const requests = []
  const xml = await sitemapXml({
    base: 'https://shop.example',
    apiBase: 'https://api.example',
    fetcher: async (url) => {
      requests.push(url)
      return {
        ok: true,
        json: async () => ({
          data: url.includes('page=1')
            ? [{ slug: 'seed-one' }]
            : [{ slug: 'seed-one' }, { slug: 'crop & soil' }],
          pagination: { totalPages: 2 },
        }),
      }
    },
  })
  assert.equal(requests.filter((url) => url.includes('/products?')).length, 2)
  assert.match(requests[0], /^https:\/\/api.example\/api\/products/)
  assert.equal(
    (xml.match(/<loc>https:\/\/shop.example\/products\/seed-one<\/loc>/g) || []).length,
    1,
  )
  assert.equal(
    (xml.match(/<loc>https:\/\/shop.example\/products\/seed-one<\/loc>/g) || []).length,
    1,
  )
  assert.match(xml, /hreflang="en-PK"/)
  assert.match(xml, /hreflang="ur-PK"/)
  assert.match(xml, /<loc>https:\/\/shop.example\/ur\/products\/seed-one<\/loc>/)
  assert.match(xml, /<loc>https:\/\/shop.example\/services\/crop-consultation<\/loc>/)
  assert.match(xml, /crop%20%26%20soil/)
  assert.doesNotMatch(xml, /\/admin|\/quote/)
  await assert.rejects(sitemapXml({ fetcher: async () => ({ ok: false }) }))
})
