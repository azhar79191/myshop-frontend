import assert from 'node:assert/strict'
import test from 'node:test'
import { build } from 'esbuild'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { readFile, access } from 'node:fs/promises'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import {
  localizedPath,
  localizedDestination,
  unlocalizedPath,
  pathLocale,
} from '../src/utils/localePaths.js'
import { routeHtml } from '../src/utils/staticSeo.js'
import { canonicalUrl } from '../src/utils/seoMetadata.js'
import { productInquiry, initialProduct } from '../src/utils/productPresentation.js'
import { createProductPageHandler } from '../api/product-page.js'

const template =
  '<!doctype html><html lang="en"><head><!-- seo-head --><!-- /seo-head --></head><body><div id="root"><!-- page-content --><!-- /page-content --></div></body></html>'
const product = {
  _id: '507f1f77bcf86cd799439011',
  slug: 'wheat-seed',
  name: 'Wheat Seed',
  description: 'Manufacturer supplied description <script>alert(1)</script>',
  brand: 'Example',
  category: 'Seeds',
  image: 'https://example.com/seed.jpg',
  sizes: [
    { size: '1 kg', price: 0, stockStatus: 'Out of Stock' },
    { size: '5 kg', price: 2000, stockStatus: 'In Stock' },
  ],
  stockStatus: 'In Stock',
  translations: { ur: { name: 'گندم کا بیج', description: 'گندم کے لیے بیج' } },
}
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
const fixture = (overrides = {}) =>
  createProductPageHandler({
    siteBase: 'https://shop.example',
    apiBase: 'https://api.example',
    loadTemplate: async () => template,
    fetcher: async (url) => ({
      ok: true,
      status: 200,
      json: async () => ({
        data: url.endsWith('/site-settings')
          ? { siteName: 'Bismillah Spray Center', contact: { whatsapp: '923001234567' } }
          : product,
      }),
    }),
    ...overrides,
  })

test('localized destinations preserve admin, external and relative links and switch only the language prefix', () => {
  assert.equal(
    localizedPath('/products?search=گندم#results', 'ur'),
    '/ur/products?search=گندم#results',
  )
  assert.equal(localizedPath('/en/products/wheat-seed', 'ur'), '/ur/products/wheat-seed')
  assert.equal(localizedPath('/', 'ur'), '/ur')
  assert.equal(localizedPath('/', 'en'), '/')
  assert.equal(localizedPath('/ur/products?page=2#list', 'en'), '/products?page=2#list')
  assert.equal(
    canonicalUrl('https://shop.example', '/en/products', '?page=2'),
    'https://shop.example/products?page=2',
  )
  assert.equal(localizedPath('/admin/settings', 'ur'), '/admin/settings')
  assert.equal(localizedPath('/admin?tab=business', 'ur'), '/admin?tab=business')
  assert.equal(localizedDestination('../products', 'ur'), '../products')
  assert.equal(localizedDestination('https://example.com', 'ur'), 'https://example.com')
  assert.equal(localizedDestination('//example.com', 'ur'), '//example.com')
  assert.equal(localizedDestination('/en/products', 'ur'), '/products')
  assert.deepEqual(localizedDestination({ pathname: '/products', search: '?page=2' }, 'ur'), {
    pathname: '/ur/products',
    search: '?page=2',
  })
  assert.equal(unlocalizedPath('/ur'), '/')
  assert.equal(pathLocale('/urdu'), null)
  assert.equal(
    canonicalUrl('https://shop.example', '/products', '?page=2'),
    'https://shop.example/products?page=2',
  )
  assert.equal(canonicalUrl('https://shop.example', '/ur/'), 'https://shop.example/ur')
})

test('Urdu HTML uses translated content and a self canonical URL', () => {
  const html = routeHtml(template, '/ur/contact', 'https://shop.example')
  assert.match(html, /<html lang="ur" dir="rtl">/)
  assert.match(html, /<h1>بسم اللہ سپرے سنٹر سے رابطہ<\/h1>/)
  assert.match(html, /href="\/ur\/products"/)
})

test('server product pages expose real product content, translated metadata, offers and reusable data', async () => {
  for (const locale of ['en', 'ur']) {
    const result = response()
    await fixture()(
      {
        method: 'GET',
        query: { id: product.slug, lang: locale },
        headers: { authorization: 'must-not-forward' },
      },
      result,
    )
    assert.equal(result.code, 200)
    assert.match(
      result.body,
      new RegExp(`<h1[^>]*>${locale === 'ur' ? 'گندم کا بیج' : 'Wheat Seed'}</h1>`),
    )
    assert.ok(result.body.includes(`/products/${product.slug}`))
    assert.match(result.body, /5 kg/)
    assert.match(result.body, /"price":2000/)
    assert.match(result.body, /"availability":"https:\/\/schema.org\/InStock"/)
    assert.doesNotMatch(result.body, /<script>alert\(1\)<\/script>/)
    const bootstrap = result.body.match(
      /id="bsc-product-data" type="application\/json">([\s\S]*?)<\/script>/,
    )[1]
    assert.equal(
      initialProduct(product.slug, { getElementById: () => ({ textContent: bootstrap }) }).name,
      product.name,
    )
    assert.equal(
      initialProduct('another-product', { getElementById: () => ({ textContent: bootstrap }) }),
      null,
    )
    assert.match(result.headers['Cache-Control'], /s-maxage=60/)
  }
})

test('product responses distinguish redirects, missing records, outages, HEAD and invalid methods', async () => {
  const redirect = response()
  await fixture()({ method: 'GET', query: { id: product._id, lang: 'ur' } }, redirect)
  assert.equal(redirect.code, 308)
  assert.equal(redirect.headers.Location, '/ur/products/wheat-seed')
  const missing = response()
  await fixture({ fetcher: async () => ({ status: 404, ok: false }) })(
    { method: 'GET', query: { id: 'missing', lang: 'ur' } },
    missing,
  )
  assert.equal(missing.code, 404)
  assert.match(missing.body, /noindex, follow/)
  assert.doesNotMatch(missing.body, /application\/ld\+json/)
  const outage = response()
  await fixture({
    fetcher: async () => {
      throw new Error('offline')
    },
  })({ method: 'GET', query: { id: product.slug } }, outage)
  assert.equal(outage.code, 503)
  assert.equal(outage.headers['Cache-Control'], 'no-store')
  const head = response()
  await fixture()({ method: 'HEAD', query: { id: product.slug } }, head)
  assert.equal(head.code, 200)
  assert.equal(head.body, undefined)
  const invalid = response()
  await fixture()({ method: 'GET', query: { id: '../admin' } }, invalid)
  assert.equal(invalid.code, 404)
})

test('product enquiries retain the chosen pack, quantity and canonical language URL', () => {
  const message = productInquiry({
    product,
    pack: product.sizes[1],
    quantity: 3,
    locale: 'ur',
    base: 'https://shop.example',
  })
  assert.match(message, /گندم کا بیج/)
  assert.match(message, /پیک کا سائز: 5 kg/)
  assert.match(message, /تعداد: 3/)
  assert.match(message, /https:\/\/shop.example\/ur\/products\/wheat-seed/)
  const shared = new URL(message.split('\n').at(-1))
  assert.equal(shared.searchParams.get('pack'), '5 kg')
  assert.equal(shared.searchParams.get('qty'), '3')
  assert.match(productInquiry({ product, quantity: 9999 }), /Quantity: 999/)
  assert.match(productInquiry({ product, quantity: -1 }), /Quantity: 1/)
})

test('deployment routing keeps localized products dynamic and the sitemap free of static-file conflicts', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  for (const locale of ['en', 'ur']) {
    assert.equal(
      config.rewrites.find((route) => route.source === localizedPath('/products/:id', locale))
        .destination,
      `/api/product-page?lang=${locale}&id=:id`,
    )
    assert.ok(config.rewrites.some((route) => route.source === localizedPath('/contact', locale)))
  }
  assert.equal(
    config.redirects.find((route) => route.source === '/en/:path*').destination,
    '/:path*',
  )
  assert.equal(
    config.rewrites.find((route) => route.source === '/sitemap.xml').destination,
    '/api/sitemap',
  )
  await assert.rejects(access(new URL('../public/sitemap.xml', import.meta.url)))
})

test('public URL language controls display and navigation regardless of saved preferences', async () => {
  const bundle = await build({
    entryPoints: [
      fileURLToPath(new URL('../src/i18n/Language.jsx', import.meta.url)),
      fileURLToPath(new URL('../src/routing/localizedRouter.jsx', import.meta.url)),
    ],
    outdir: 'out',
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    packages: 'external',
    jsx: 'automatic',
    plugins: [
      {
        name: 'settings-fixture',
        setup(builder) {
          builder.onResolve({ filter: /hooks\/useSiteSettings$/ }, () => ({
            path: 'settings',
            namespace: 'fixture',
          }))
          builder.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({
            contents: 'export const useSiteSettings = () => ({ urduTranslations: [] })',
          }))
        },
      },
    ],
  })
  const exports = bundle.outputFiles.map((file) => {
    const module = { exports: {} }
    new Function('require', 'module', 'exports', file.text)(
      createRequire(import.meta.url),
      module,
      module.exports,
    )
    return module.exports
  })
  const language = exports.find((item) => item.LanguageProvider),
    router = exports.find((item) => item.Link)
  const previous = globalThis.localStorage
  globalThis.localStorage = { getItem: () => 'ur' }
  try {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/ur/products?search=gandum'] },
        React.createElement(
          language.LanguageProvider,
          null,
          React.createElement(
            'div',
            null,
            React.createElement(language.T, null, 'Products'),
            React.createElement(router.Link, { to: '/contact' }, 'contact'),
            React.createElement(router.Link, { to: '/admin/login' }, 'admin'),
          ),
        ),
      ),
    )
    assert.match(html, /مصنوعات/)
    assert.match(html, /href="\/ur\/contact"/)
    assert.match(html, /href="\/admin\/login"/)
    globalThis.localStorage = { getItem: () => 'ur' }
    const english = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/products'] },
        React.createElement(
          language.LanguageProvider,
          null,
          React.createElement(
            'div',
            null,
            React.createElement(language.T, null, 'Products'),
            React.createElement(router.Link, { to: '/contact' }, 'contact'),
          ),
        ),
      ),
    )
    assert.match(english, /Products/)
    assert.match(english, /href="\/contact"/)
    assert.doesNotMatch(english, /href="\/(en|ur)\//)
  } finally {
    if (previous === undefined) delete globalThis.localStorage
    else globalThis.localStorage = previous
  }
})
