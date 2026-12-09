import assert from 'node:assert/strict'
import test from 'node:test'
import { build } from 'esbuild'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import helmet from 'react-helmet-async'
const { HelmetProvider } = helmet

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  stdin: {
    contents: `
    export { LanguageProvider } from './src/i18n/Language.jsx';
    export { default as SearchableSelect } from './src/components/admin/SearchableSelect.jsx';
    export { default as ContactForm } from './src/components/forms/ContactForm.jsx';
    export { default as Quote } from './src/pages/Quote/index.jsx';
    export { default as Filters } from './src/pages/Products/components/ProductsFilters.jsx';
    export { default as ServiceCard } from './src/components/cards/ServiceCard.jsx';
    export { QuoteEditor } from './src/pages/Admin/Quotes/QuoteList.jsx';
    export { default as OrderingInfo } from './src/components/common/OrderingInfo.jsx';
    export { default as ProductsGrid } from './src/pages/Products/components/ProductsGrid.jsx';
    export { default as CropSolutions } from './src/pages/Home/components/CropSolutions.jsx';
    export { default as SettingsActions } from './src/components/admin/SettingsActions.jsx';
    export { default as PageHeader } from './src/components/layout/PageHeader.jsx';
    export { default as Pagination } from './src/pages/Products/components/Pagination.jsx';
    export { default as AppErrorBoundary } from './src/components/common/AppErrorBoundary.jsx';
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
  define: { 'import.meta.env': '{}' },
  loader: { '.css': 'empty' },
  plugins: [
    {
      name: 'customer-fixtures',
      setup(builder) {
        builder.onResolve({ filter: /(?:^|\/)useSiteSettings(?:\.js)?$/ }, () => ({
          path: 'settings',
          namespace: 'fixture',
        }))
        builder.onResolve({ filter: /contexts\/QuoteContext$/ }, () => ({
          path: 'quote',
          namespace: 'fixture',
        }))
        builder.onResolve({ filter: /api\/axios$/ }, () => ({ path: 'api', namespace: 'fixture' }))
        builder.onResolve({ filter: /i18n\/localizedToast$/ }, () => ({
          path: 'toast',
          namespace: 'fixture',
        }))
        builder.onLoad({ filter: /.*/, namespace: 'fixture' }, ({ path }) => ({
          resolveDir: root,
          contents: {
            settings: `import { DEFAULT_SITE_SETTINGS } from './src/data/defaultSiteSettings.js'; export const useSiteSettings = () => DEFAULT_SITE_SETTINGS;`,
            quote: `export const useQuote = () => ({ items: [{ key: 'seed:1kg', productId: '507f1f77bcf86cd799439011', name: 'Seeds', size: '1kg', quantity: 2, image: '/seed.jpg' }], update: () => {} });`,
            api: `export const uploadFile = () => { throw new Error('Unexpected upload during render') }; export default { get: () => { throw new Error('Unexpected API request during render') }, post: () => { throw new Error('Unexpected submission during render') } };`,
            toast: `export const toast = { success() {}, error() {}, info() {} };`,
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
const render = (Component, props = {}, path = '/en') => {
  const previous = globalThis.localStorage
  globalThis.localStorage = { getItem: () => (path.startsWith('/ur') ? 'ur' : 'en') }
  try {
    return renderToStaticMarkup(
      React.createElement(
        HelmetProvider,
        null,
        React.createElement(
          MemoryRouter,
          {
            initialEntries: [
              path.startsWith('/ur') ? path : path.replace(/^\/en(?=\/|$)/, '') || '/',
            ],
          },
          React.createElement(
            screens.LanguageProvider,
            null,
            React.createElement(Component, props),
          ),
        ),
      ),
    )
  } finally {
    if (previous === undefined) delete globalThis.localStorage
    else globalThis.localStorage = previous
  }
}

test('catalog pagination exposes real localized links with the active filters', () => {
  const html = render(
    screens.Pagination,
    {
      pagination: { currentPage: 2, totalPages: 3, hasPrevPage: true, hasNextPage: true },
      handlePageChange() {},
    },
    '/ur/products?category=Seeds&page=2',
  )
  assert.match(html, /href="\/ur\/products\?category=Seeds&amp;page=3"/)
  assert.match(html, /href="\/ur\/products\?category=Seeds"/)
  assert.match(html, /aria-current="page"/)
})

test('shared page headers keep localized CMS headings and breadcrumb links', () => {
  for (const locale of ['en', 'ur']) {
    const html = render(
      screens.PageHeader,
      {
        path: '/products',
        imageKey: 'products',
        breadcrumb: 'Products',
        children: React.createElement('form', { 'aria-label': 'Product search' }),
      },
      `/${locale}/products`,
    )
    assert.match(html, /<h1>/)
    assert.match(html, /aria-current="page"/)
    assert.match(html, new RegExp('href="' + (locale === 'ur' ? '/ur' : '/') + '"'))
    assert.match(html, /aria-label="Product search"/)
    assert.doesNotMatch(html, /opacity:0/)
  }
})

test('customer forms render in English and Urdu without losing phone requirements or pack identifiers', () => {
  for (const locale of ['en', 'ur']) {
    const contact = render(screens.ContactForm, {}, `/${locale}/contact`)
    assert.match(contact, /id="contact-name"[^>]*autoComplete="name"/)
    assert.match(contact, /id="contact-phone"[^>]*required=""/)
    assert.match(contact, /name="preferredContact"/)
    const quote = render(screens.Quote, {}, `/${locale}/quote`)
    assert.match(quote, /src="\/seed.jpg"/)
    assert.match(
      quote,
      new RegExp('href="' + (locale === 'ur' ? '/ur' : '') + '/products/507f1f77bcf86cd799439011"'),
    )
    assert.match(quote, /1kg/)
    assert.match(quote, /value="2"/)
    assert.match(quote, locale === 'ur' ? /قیمت/ : /Your quote basket/)
  }
})

test('catalog and service controls preserve shareable filter and service values', () => {
  const html = render(screens.Filters, {
    categories: ['Seeds'],
    brands: ['FFC'],
    crops: ['Wheat'],
    filters: { crop: 'Wheat', category: 'Seeds' },
    showFilters: false,
  })
  assert.match(html, /value="Wheat" selected=""/)
  assert.match(html, /aria-pressed="true"/)
  assert.doesNotMatch(html, /<dialog/)
  const service = render(
    screens.ServiceCard,
    { service: { title: 'Soil testing', description: 'Field support', icon: 'leaf' } },
    '/ur/services',
  )
  assert.match(service, /href="\/ur\/services\?service=Soil%20testing#book-service"/)
})

test('settings prevent redundant saves and disable all actions during a save', () => {
  const clean = render(screens.SettingsActions, { hasChanges: false })
  assert.match(clean, /type="submit" disabled=""/)
  const dirty = render(screens.SettingsActions, { hasChanges: true })
  assert.doesNotMatch(dirty, /type="submit" disabled/)
  const saving = render(screens.SettingsActions, { hasChanges: true, saving: true })
  assert.equal((saving.match(/disabled=""/g) || []).length, 3)
})

test('quote management preserves nullable prices and renders saved prices and status in both languages', () => {
  const quote = {
    _id: '507f1f77bcf86cd799439012',
    __v: 0,
    name: 'Farmer',
    phone: '03001234567',
    fulfillment: 'collection',
    status: 'Quoted',
    items: [
      {
        productId: '507f1f77bcf86cd799439011',
        name: 'Seeds',
        size: '1kg',
        quantity: 3,
        unitPrice: 10.1,
      },
    ],
    deliveryCharge: 0.2,
    total: 30.5,
    history: [],
  }
  for (const locale of ['en', 'ur']) {
    const html = render(screens.QuoteEditor, { quote, staff: [] }, `/${locale}`)
    assert.match(html, /value="10.1"/)
    assert.match(html, /value="0.2"/)
    assert.match(html, /wa.me/)
    assert.match(html, locale === 'ur' ? /قیمت/ : /Agreed unit price/)
    assert.doesNotMatch(
      render(screens.OrderingInfo, {}, `/${locale}`).replace(/<[^>]*>/g, ''),
      /\b(payment|cash|card)\b|ادائیگی/i,
    )
  }
  const unpriced = render(screens.QuoteEditor, {
    quote: {
      ...quote,
      status: 'New',
      total: null,
      items: [{ ...quote.items[0], unitPrice: null }],
      deliveryCharge: null,
    },
    staff: [],
  })
  assert.match(unpriced, /Awaiting prices/)
  assert.doesNotMatch(unpriced, /wa.me/)
})

test('empty catalog results offer explicit spelling suggestions without changing the search', () => {
  const html = render(screens.ProductsGrid, {
    products: [],
    loading: false,
    error: null,
    suggestions: ['wheat seed'],
    onSuggestion: () => {},
  })

  test('catalog failures offer retry while preserving matching results during refresh', () => {
    const product = {
      _id: 'wheat-seed',
      name: 'Wheat seed',
      category: 'Seeds',
      description: 'Certified wheat seed',
      sizes: [],
    }
    const staleResults = render(screens.ProductsGrid, {
      products: [product],
      loading: true,
      error: null,
      onRetry() {},
      hasCurrentResults: true,
      viewMode: 'grid',
      clearSearch() {},
    })
    assert.match(staleResults, /Wheat seed/)
    assert.match(staleResults, /Updating products/)
    const failedRefresh = render(screens.ProductsGrid, {
      products: [product],
      loading: false,
      error: 'Network error. Please check your internet connection.',
      onRetry() {},
      hasCurrentResults: true,
      viewMode: 'grid',
      clearSearch() {},
    })
    assert.match(failedRefresh, /Wheat seed/)
    assert.match(failedRefresh, /Showing the last results/)
    assert.match(failedRefresh, /role="alert"/)
    assert.match(failedRefresh, />Retry</)
  })

  test('catalog does not show results for a different filter while its request is pending', () => {
    const html = render(screens.ProductsGrid, {
      products: [{ _id: 'old', name: 'Old filtered result' }],
      loading: false,
      error: null,
      hasCurrentResults: false,
      viewMode: 'grid',
      clearSearch() {},
    })

    test('crop solutions align the introduction with the top of the crop cards', async () => {
      const source = await readFile(
        new URL('../src/pages/Home/components/CropSolutions.jsx', import.meta.url),
        'utf8',
      )
      assert.match(source, /grid items-start gap-8 lg:grid-cols-/)
      assert.doesNotMatch(source, /grid items-end gap-8 lg:grid-cols-/)
    })
    assert.doesNotMatch(html, /Old filtered result/)
  })

  test('a failed filtered search shows recovery instead of stale results or endless loading', () => {
    const html = render(screens.ProductsGrid, {
      products: [{ _id: 'old', name: 'Old filtered result' }],
      loading: false,
      error: 'Network error. Please check your internet connection.',
      hasCurrentResults: false,
      viewMode: 'grid',
      clearSearch() {},
      onRetry() {},
    })
    assert.match(html, /role="alert"/)
    assert.match(html, />Retry</)
    assert.doesNotMatch(html, /Old filtered result/)
  })

  test('route changes reset a captured error so navigation can recover without a full reload', () => {
    const boundary = screens.AppErrorBoundary
    assert.deepEqual(
      boundary.getDerivedStateFromProps(
        { resetKey: '/contact' },
        { hasError: true, resetKey: '/products' },
      ),
      { hasError: false, resetKey: '/contact' },
    )
    assert.equal(
      boundary.getDerivedStateFromProps(
        { resetKey: '/products' },
        { hasError: true, resetKey: '/products' },
      ),
      null,
    )
  })

  test('the app scopes error recovery to the current route', async () => {
    const [app, main] = await Promise.all([
      readFile(new URL('../src/App.jsx', import.meta.url), 'utf8'),
      readFile(new URL('../src/main.jsx', import.meta.url), 'utf8'),
    ])
    assert.match(app, /<AppErrorBoundary resetKey=/)
    assert.match(main, /<AppErrorBoundary resetKey=/)
  })
  assert.match(html, /Try a similar search/)
  assert.match(html, /wheat seed/)
  assert.match(html, /active ingredient/)
})

test('custom dropdown preserves form submission values and required/disabled semantics', () => {
  const options = [
    React.createElement('option', { key: '', value: '' }, 'Unassigned'),
    React.createElement('option', { key: 'staff', value: 'staff-id' }, 'Muhammad Zafar'),
  ]
  const html = render(screens.SearchableSelect, {
    id: 'assigned-staff',
    name: 'assignedTo',
    value: 'staff-id',
    onChange() {},
    required: true,
    children: options,
  })
  assert.match(html, /id="assigned-staff"/)
  assert.match(html, /aria-haspopup="listbox"/)
  assert.match(html, /aria-expanded="false"/)
  assert.match(html, /class="admin-select-native"[^>]*name="assignedTo"/)
  assert.match(html, /value="staff-id" selected=""/)
  assert.match(html, /required=""/)
  const disabled = render(screens.SearchableSelect, {
    value: '',
    disabled: true,
    children: options,
  })
  assert.match(disabled, /type="button"[^>]*disabled=""/)
})

test('multiple dropdowns get unique trigger identifiers without caller-provided IDs', () => {
  const Pair = () =>
    React.createElement(
      'div',
      null,
      ['first', 'second'].map((key) =>
        React.createElement(
          screens.SearchableSelect,
          { key, value: '', onChange() {} },
          React.createElement('option', { value: '' }, 'Unassigned'),
        ),
      ),
    )
  const html = render(Pair)
  const ids = [...html.matchAll(/<button[^>]*id="([^"]+)"/g)].map((match) => match[1])
  assert.equal(ids.length, 2)
  assert.equal(new Set(ids).size, 2)
})
