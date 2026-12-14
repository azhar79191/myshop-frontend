import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { createPublicPageHandler } from '../api/public-page.js'
import { pageCopy, pageMetadata } from '../src/utils/siteContent.js'
const template =
  '<!doctype html><html><head><!-- seo-head --><!-- /seo-head --></head><body><div id="root"><!-- page-content --><!-- /page-content --></div></body></html>'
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
const settings = {
  siteName: 'Custom Farm',
  aboutContent: {
    introduction: { en: 'Saved introduction', ur: 'محفوظ تعارف' },
    mission: { en: 'Saved mission', ur: 'محفوظ مقصد' },
  },
  seoPages: {
    '/about': {
      title: { en: 'Custom About', ur: 'ہمارے بارے میں' },
      description: { en: 'Custom description', ur: 'محفوظ وضاحت' },
      image: 'https://example.com/shared.jpg',
    },
  },
}

test('public HTML and client metadata share CMS settings, images and Urdu copy', async () => {
  for (const locale of ['en', 'ur']) {
    let options
    const handler = createPublicPageHandler({
      siteBase: 'https://shop.example',
      apiBase: 'https://api.example/api',
      loadTemplate: async () => template,
      fetcher: async (_url, input) => {
        options = input
        return { ok: true, json: async () => ({ data: settings }) }
      },
    })
    const result = response()
    await handler(
      {
        method: 'GET',
        query: { route: 'about', lang: locale },
        headers: { authorization: 'must-not-forward', cookie: 'private' },
      },
      result,
    )
    assert.equal(result.code, 200)
    const expected = pageMetadata(settings, '/about', locale)
    assert.ok(result.body.includes(`<title>${expected.title} | Custom Farm</title>`))
    assert.ok(result.body.includes(expected.description))
    assert.ok(result.body.includes(pageCopy(settings, '/about', locale).heading))
    assert.match(result.body, /https:\/\/example.com\/shared.jpg/)
    assert.match(result.body, /id="bsc-site-settings"/)
    assert.equal(options.headers.authorization, undefined)
    assert.equal(options.headers.cookie, undefined)
    assert.match(result.headers['Cache-Control'], /s-maxage=30/)
  }
})

test('public page renderer escapes content, rejects private routes and reports outages', async () => {
  const handler = createPublicPageHandler({
    loadTemplate: async () => template,
    fetcher: async () => ({
      ok: true,
      json: async () => ({
        data: {
          ...settings,
          aboutContent: { introduction: { en: '<script>bad()</script>', ur: '' } },
        },
      }),
    }),
  })
  const result = response()
  await handler({ method: 'GET', query: { route: 'about' } }, result)
  assert.doesNotMatch(result.body, /<script>bad\(\)<\/script>/)
  assert.match(result.body, /&lt;script&gt;/)
  for (const name of ['admin', '../contact', ['about']]) {
    const invalid = response()
    await handler({ method: 'GET', query: { route: name } }, invalid)
    assert.equal(invalid.code, 404)
  }
  const post = response()
  await handler({ method: 'POST', query: {} }, post)
  assert.equal(post.code, 405)
  const outage = response()
  await createPublicPageHandler({
    loadTemplate: async () => template,
    fetcher: async () => {
      throw new Error('offline')
    },
  })({ method: 'GET', query: { route: 'contact' } }, outage)
  assert.equal(outage.code, 503)
  assert.equal(outage.headers['Cache-Control'], 'no-store')
})

test('public routes render CMS content on request rather than using stale static files', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  assert.equal(
    config.rewrites.find((route) => route.source === '/about').destination,
    '/api/public-page?lang=en&route=about',
  )
  assert.equal(
    config.rewrites.find((route) => route.source === '/').destination,
    '/api/public-page?lang=en&route=home',
  )
  assert.equal(
    config.rewrites.find((route) => route.source === '/faq').destination,
    '/api/public-page?lang=en&route=faq',
  )
  assert.equal(
    config.rewrites.find((route) => route.source === '/blog/:slug').destination,
    '/api/blog-page?lang=en&kind=article&slug=:slug',
  )
  assert.equal(
    config.rewrites.find((route) => route.source === '/services/:slug').destination,
    '/api/service-page?lang=en&slug=:slug',
  )
  assert.equal(config.functions['api/public-page.js'].includeFiles, 'dist/index.html')
  assert.equal(config.functions['api/blog-page.js'].includeFiles, 'dist/index.html')
  assert.equal(config.functions['api/service-page.js'].includeFiles, 'dist/index.html')
})

test('FAQ SSR renders public answers and matching FAQ structured data', async () => {
  const handler = createPublicPageHandler({
    siteBase: 'https://shop.example',
    loadTemplate: async () => template,
    fetcher: async (url) =>
      url.endsWith('/site-settings')
        ? { ok: true, json: async () => ({ data: settings }) }
        : {
            ok: true,
            json: async () => ({
              data: [
                {
                  question: 'How should I use a crop-care product?',
                  answer: 'Follow the product label and local agronomist guidance.',
                },
              ],
            }),
          },
  })
  const result = response()
  await handler({ method: 'GET', query: { route: 'faq', lang: 'en' } }, result)

  assert.equal(result.code, 200)
  assert.match(result.body, /How should I use a crop-care product\?/)
  assert.match(result.body, /Follow the product label and local agronomist guidance\./)
  const script = result.body.match(
    /<script data-rh="true" type="application\/ld\+json">([\s\S]*?)<\/script>/,
  )
  const faqPage = JSON.parse(script[1])['@graph'].find((item) => item['@type'] === 'FAQPage')
  assert.equal(faqPage.mainEntity[0].name, 'How should I use a crop-care product?')
})
