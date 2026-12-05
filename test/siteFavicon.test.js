import assert from 'node:assert/strict'
import test from 'node:test'
import { applySiteFavicon, faviconUrl } from '../src/utils/siteFavicon.js'
import { routeHtml } from '../src/utils/staticSeo.js'

test('favicons use transparent square PNG renditions without changing protected URLs', () => {
  assert.equal(
    faviconUrl('https://res.cloudinary.com/shop/image/upload/v12/icons/tab.png'),
    'https://res.cloudinary.com/shop/image/upload/c_pad,w_64,h_64,b_transparent,f_png/v12/icons/tab.png',
  )
  for (const source of [
    'https://example.com/tab.png',
    'https://res.cloudinary.com/shop/image/upload/s--signed--/v1/tab.png',
    'https://res.cloudinary.com/shop/image/upload/v1/tab.png?__cld_token__=signed',
  ])
    assert.equal(faviconUrl(source), source)
  for (const source of ['', null, 'javascript:alert(1)', 'not a URL'])
    assert.equal(faviconUrl(source), '/favicon.svg')
})

test('browser favicon updates and removal restore the default independently of touch icons', () => {
  const removed = []
  const link = { removeAttribute: (key) => removed.push(key) }
  const document = {
    querySelector: (selector) => {
      assert.equal(selector, 'link[rel="icon"]')
      return link
    },
  }
  applySiteFavicon(document, 'https://example.com/tab.png')
  assert.equal(link.href, 'https://example.com/tab.png')
  applySiteFavicon(document, '')
  assert.equal(link.href, '/favicon.svg')
  assert.deepEqual(removed, ['type', 'sizes', 'type', 'sizes'])
})

test('public HTML exposes the saved favicon before React loads on both language routes', () => {
  const template =
    '<head><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple.png"><!-- seo-head --><!-- /seo-head --></head>'
  for (const path of ['/en', '/ur/products']) {
    const html = routeHtml(template, path, 'https://shop.example', {
      title: 'Shop',
      description: 'Farm',
      settings: {
        siteLogo: 'https://example.com/logo.png',
        siteFavicon: 'https://example.com/tab.png?a=1&b=2',
      },
    })
    assert.match(html, /rel="icon" href="https:\/\/example.com\/tab.png\?a=1&amp;b=2"/)
    assert.match(html, /rel="apple-touch-icon" href="\/apple.png"/)
    assert.doesNotMatch(html, /href="https:\/\/example.com\/logo.png"/)
  }
})
