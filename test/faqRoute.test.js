import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { canonicalUrl, languageAlternates, publicPages } from '../src/utils/seoMetadata.js'
import { localizedPath } from '../src/utils/localePaths.js'

const readSource = (path) => readFile(new URL(path, import.meta.url), 'utf8')

test('FAQ is a localized public route using the existing FAQ page and public SEO conventions', async () => {
  const [routes, home] = await Promise.all([
    readSource('../src/routes/AppRoutes.jsx'),
    readSource('../src/pages/Home/components/FAQPreview.jsx'),
  ])
  assert.match(routes, /const FAQ = lazy\(\(\) => import\('\.\.\/pages\/FAQ'\)\)/)
  assert.match(routes, /path="faq"[\s\S]*?<FAQ \/>/)
  assert.match(home, /to="\/faq"/)
  assert.ok(publicPages['/faq'])
  assert.equal(canonicalUrl('https://shop.example', '/ur/faq'), 'https://shop.example/ur/faq')
  assert.deepEqual(
    languageAlternates('https://shop.example', '/faq').map(({ language, href }) => [
      language,
      href,
    ]),
    [
      ['en-PK', 'https://shop.example/faq'],
      ['ur-PK', 'https://shop.example/ur/faq'],
      ['x-default', 'https://shop.example/faq'],
    ],
  )
  assert.equal(localizedPath('/faq', 'ur'), '/ur/faq')
})
