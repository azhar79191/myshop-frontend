import assert from 'node:assert/strict'
import test from 'node:test'
import { createBlogPageHandler } from '../api/blog-page.js'
import { createServicePageHandler } from '../api/service-page.js'
import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'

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
  end() {
    return this
  },
})

const apiResponse = (data, extra = {}) => ({
  ok: true,
  status: 200,
  json: async () => ({ data, ...extra }),
})

test('blog article SSR serves escaped article text, canonical metadata and article schema', async () => {
  const article = {
    slug: 'wheat-guide',
    title: 'Wheat guide',
    metaTitle: 'Wheat Guide for Pakistan | Custom Farm',
    metaDescription: 'A practical wheat farming guide for Punjab farmers.',
    introduction: 'A practical guide.',
    content:
      '<h2>Preparation</h2><p>Use clean seed &amp; prepare the field.</p><script>bad()</script>',
    publishedAt: '2025-12-01T00:00:00.000Z',
    author: 'Farm Team',
    category: 'crop-guides',
    featuredImage: '/uploads/media/wheat.jpg',
    faqs: [{ question: 'When should I sow?', answer: 'Use the locally recommended window.' }],
  }
  const handler = createBlogPageHandler({
    siteBase: 'https://shop.example',
    apiBase: 'https://api.example/api',
    loadTemplate: async () => template,
    fetcher: async (url) =>
      url.endsWith('/site-settings')
        ? apiResponse({ ...DEFAULT_SITE_SETTINGS, siteName: 'Custom Farm' })
        : apiResponse(article),
  })
  const result = response()
  await handler(
    { method: 'GET', query: { kind: 'article', slug: article.slug, lang: 'en' } },
    result,
  )

  assert.equal(result.code, 200)
  assert.match(result.body, /<title>Wheat Guide for Pakistan \| Custom Farm<\/title>/)
  assert.match(result.body, /rel="canonical" href="https:\/\/shop.example\/blog\/wheat-guide"/)
  assert.match(result.body, /property="og:type" content="article"/)
  assert.match(result.body, /class="blog-article-layout"/)
  assert.match(result.body, /class="blog-article-title"/)
  assert.match(result.body, /class="blog-article-hero-image"/)
  assert.match(
    result.body,
    /property="og:image" content="https:\/\/api.example\/uploads\/media\/wheat.jpg"/,
  )
  assert.match(result.body, /Use clean seed &amp; prepare the field\./)
  assert.match(result.body, /When should I sow\?/)
  assert.doesNotMatch(result.body, /<script>bad\(\)<\/script>/)

  const script = result.body.match(
    /<script data-rh="true" type="application\/ld\+json">([\s\S]*?)<\/script>/,
  )
  const graph = JSON.parse(script[1])['@graph']
  assert.ok(graph.some((item) => item['@type'] === 'BlogPosting'))
  assert.ok(graph.some((item) => item['@type'] === 'FAQPage'))
})

test('blog article SSR omits missing publish dates instead of rendering the Unix epoch', async () => {
  const article = { slug: 'draft-guide', title: 'Draft guide', status: 'published' }
  const handler = createBlogPageHandler({
    siteBase: 'https://shop.example',
    apiBase: 'https://api.example/api',
    loadTemplate: async () => template,
    fetcher: async (url) =>
      url.endsWith('/site-settings') ? apiResponse(DEFAULT_SITE_SETTINGS) : apiResponse(article),
  })
  const result = response()
  await handler({ method: 'GET', query: { kind: 'article', slug: article.slug } }, result)

  assert.equal(result.code, 200)
  assert.doesNotMatch(result.body, /1970-01-01/)
})

test('blog category SSR exposes crawlable category and article links', async () => {
  const handler = createBlogPageHandler({
    siteBase: 'https://shop.example',
    loadTemplate: async () => template,
    fetcher: async (url) =>
      url.endsWith('/site-settings')
        ? apiResponse(DEFAULT_SITE_SETTINGS)
        : apiResponse(
            [
              {
                slug: 'wheat-guide',
                title: 'Wheat guide',
                introduction: 'Field guide',
                category: 'crop-guides',
              },
            ],
            { pagination: { currentPage: 1, totalPages: 1 } },
          ),
  })
  const result = response()
  await handler(
    { method: 'GET', query: { kind: 'category', slug: 'crop-guides', lang: 'en' } },
    result,
  )

  assert.equal(result.code, 200)
  assert.match(result.body, /href="\/blog\/wheat-guide"/)
  assert.match(result.body, /href="\/blog\/category\/crop-guides"/)
  assert.match(result.body, /class="blog-category-nav"/)
  assert.match(result.body, /class="blog-card"/)
  assert.match(result.body, /class="blog-card-read-link"/)
  assert.match(
    result.body,
    /<title>Crop Guides – Agriculture Knowledge Hub \| Bismillah Spray Center<\/title>/,
  )
  assert.match(result.body, /@type":"CollectionPage"/)
})

test('service detail SSR uses configured settings and reports missing services as not found', async () => {
  const settings = {
    ...DEFAULT_SITE_SETTINGS,
    services: [
      {
        slug: 'soil-testing',
        title: 'Soil Testing',
        description: 'Find nutrient gaps before planting.',
        details: 'Bring a representative soil sample.',
        category: 'Advice & Diagnosis',
      },
    ],
  }
  const handler = createServicePageHandler({
    siteBase: 'https://shop.example',
    loadTemplate: async () => template,
    fetcher: async () => apiResponse(settings),
  })
  const result = response()
  await handler({ method: 'GET', query: { slug: 'soil-testing', lang: 'en' } }, result)

  assert.equal(result.code, 200)
  assert.match(result.body, /<h1>Soil Testing<\/h1>/)
  assert.match(result.body, /Bring a representative soil sample\./)
  assert.match(result.body, /\/services\?service=Soil%20Testing#book-service/)
  assert.match(result.body, /@type":"Service"/)
  assert.match(result.body, /rel="canonical" href="https:\/\/shop.example\/services\/soil-testing"/)

  const missing = response()
  await handler({ method: 'GET', query: { slug: 'unknown-service', lang: 'en' } }, missing)
  assert.equal(missing.code, 404)
  assert.equal(missing.headers['X-Robots-Tag'], 'noindex, follow')
})
