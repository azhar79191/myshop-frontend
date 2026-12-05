import assert from 'node:assert/strict'
import test from 'node:test'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import helmet from 'react-helmet-async'
const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  stdin: {
    contents: `
  export { LanguageProvider } from './src/i18n/Language.jsx';
  export { default as AboutHero } from './src/pages/About/components/AboutHero.jsx';
  export { default as Mission } from './src/pages/About/components/MissionVision.jsx';
  export { default as Footer } from './src/components/layout/Footer.jsx';
  export { default as Policy } from './src/components/common/PolicyPage.jsx';
  export { default as ContentSettings } from './src/components/admin/ContentSettings.jsx';
  export { setFixture, getFixture } from './src/hooks/useSiteSettings';
`,
    resolveDir: root,
    loader: 'jsx',
  },
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'node',
  packages: 'external',
  jsx: 'automatic',
  loader: { '.css': 'empty' },
  define: { 'import.meta.env': '{}' },
  plugins: [
    {
      name: 'content-fixtures',
      setup(builder) {
        builder.onResolve({ filter: /useSiteSettings$/ }, () => ({
          path: 'settings',
          namespace: 'fixture',
        }))
        builder.onResolve({ filter: /useBrands$/ }, () => ({
          path: 'brands',
          namespace: 'fixture',
        }))
        builder.onResolve({ filter: /useGallery$/ }, () => ({
          path: 'gallery',
          namespace: 'fixture',
        }))
        builder.onResolve({ filter: /api\/axios$/ }, () => ({ path: 'api', namespace: 'fixture' }))
        builder.onLoad({ filter: /.*/, namespace: 'fixture' }, ({ path }) => ({
          resolveDir: root,
          contents: {
            settings: `import { DEFAULT_SITE_SETTINGS } from './src/data/defaultSiteSettings.js'; import { mergeSettings } from './src/utils/mergeSettings.js'; let fixture = mergeSettings(DEFAULT_SITE_SETTINGS); export const useSiteSettings = () => fixture; export const getFixture = () => fixture; export const setFixture = value => { fixture = mergeSettings(DEFAULT_SITE_SETTINGS, value); };`,
            brands: `export const useBrands = () => ({ brands: [{ _id: 'brand', name: 'Configured Brand', isActive: true }] });`,
            gallery: `export const useGallery = () => ({ galleryImages: [] });`,
            api: `export default {}; export const uploadFile = () => { throw new Error('Unexpected upload during render'); };`,
          }[path],
        }))
      },
    },
  ],
})
const module = { exports: {} }
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(
  createRequire(import.meta.url),
  module,
  module.exports,
)
const screens = module.exports
const render = (component, props, locale = 'en') => {
  const previous = globalThis.localStorage
  globalThis.localStorage = { getItem: () => locale }
  try {
    return renderToStaticMarkup(
      React.createElement(
        helmet.HelmetProvider,
        null,
        React.createElement(
          MemoryRouter,
          { initialEntries: [locale === 'ur' ? '/ur/about' : '/about'] },
          React.createElement(
            screens.LanguageProvider,
            null,
            React.createElement(component, props),
          ),
        ),
      ),
    )
  } finally {
    if (previous === undefined) delete globalThis.localStorage
    else globalThis.localStorage = previous
  }
}

const visible = (html) => html.replace(/<[^>]+>/g, '')

test('about badges, business story and footer brands use saved data in English and Urdu', () => {
  screens.setFixture({
    siteName: 'Custom Farm',
    aboutStats: [
      { number: '42', label: 'Years of Service' },
      { number: '1234', label: 'Happy Farmers' },
      { number: '80', label: 'Products' },
      { number: '17', label: 'Brand Partners' },
    ],
    aboutContent: {
      foundedYear: '2000',
      introduction: { en: 'Saved story', ur: 'محفوظ کہانی' },
      mission: { en: 'Saved mission', ur: 'محفوظ مقصد' },
      footerDescription: { en: 'Saved footer', ur: 'محفوظ تعارف' },
    },
  })
  try {
    for (const locale of ['en', 'ur']) {
      const about = visible(render(screens.AboutHero, {}, locale))
      assert.match(about, /42/)
      assert.match(about, /1234/)
      assert.match(about, /17/)
      assert.match(about, /2000/)
      assert.doesNotMatch(about, /500\+|8\+/)
      assert.match(about, locale === 'ur' ? /محفوظ کہانی/ : /Saved story/)
      const mission = visible(render(screens.Mission, {}, locale))
      assert.match(mission, locale === 'ur' ? /محفوظ مقصد/ : /Saved mission/)
      const footer = render(screens.Footer, {}, locale)
      assert.match(footer, /Configured Brand/)
      assert.match(footer, /brand=Configured%20Brand/)
      assert.match(footer, locale === 'ur' ? /محفوظ تعارف/ : /Saved footer/)
    }
  } finally {
    screens.setFixture({})
  }
})

test('policy dates remain unknown until a saved revision and custom text is escaped', () => {
  screens.setFixture({
    policies: {
      privacy: {
        updatedAt: null,
        sections: [
          {
            title: { en: 'Saved heading', ur: '' },
            body: { en: '<script>bad()</script>', ur: '' },
          },
        ],
      },
    },
  })
  let html = render(screens.Policy, { kind: 'privacy', path: '/privacy-policy' })
  assert.match(html, /Revision date not recorded/)
  assert.doesNotMatch(html, /<script>bad\(\)<\/script>/)
  screens.setFixture({ policies: { privacy: { updatedAt: '2024-05-01T00:00:00Z' } } })
  html = render(screens.Policy, { kind: 'privacy', path: '/privacy-policy' })
  assert.match(html, /dateTime="2024-05-01T00:00:00Z"/)
  assert.match(html, /2024/)
  screens.setFixture({})
})

test('content editor renders complete controls without credentials or payment settings', () => {
  const html = visible(
    render(screens.ContentSettings, { form: screens.getFixture(), setValue() {}, onBusy() {} }),
  )
  for (const label of [
    'Business story',
    'Page images',
    'Homepage sections',
    'Policy content',
    'Page content and SEO',
  ])
    assert.ok(html.includes(label))
  assert.doesNotMatch(html, /Cloudinary API secret|payment method/i)
})
