import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile, readdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { parse } from '@babel/parser'
import { build } from 'esbuild'
import React from 'react'
import { renderToStaticMarkup as renderStatic } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
const renderToStaticMarkup = (element) =>
  renderStatic(
    React.createElement(
      MemoryRouter,
      { initialEntries: [globalThis.localStorage?.getItem('bsc_language') === 'ur' ? '/ur' : '/'] },
      element,
    ),
  )
import { translate, urduDictionary } from '../src/i18n/translate.js'
import helmetPackage from 'react-helmet-async'
const { HelmetProvider } = helmetPackage

test('Urdu translation preserves inline spacing, references, and custom overrides', () => {
  assert.equal(translate(' Home ', 'ur'), ' ہوم ')
  assert.equal(translate('Home', 'en'), 'Home')
  assert.equal(translate(12, 'ur'), 12)
  assert.equal(translate('Reference: BSC-123', 'ur'), 'حوالہ نمبر: BSC-123')
  assert.equal(translate('Page 3 of 12', 'ur'), 'صفحہ 3، کل 12')
  assert.equal(
    translate('Home', 'ur', [{ original: '  Home\n', translation: 'مرکزی صفحہ' }]),
    'مرکزی صفحہ',
  )
  assert.equal(
    translate('Showing 6 of 20 products', 'ur'),
    'کل 20 مصنوعات میں سے 6 دکھائی جارہی ہیں',
  )
  assert.equal(translate('Remove Seeds filter', 'ur'), 'بیج کا فلٹر ہٹائیں')
  assert.equal(translate('7:00 AM - 7:00 PM', 'ur'), '7:00 صبح تا 7:00 رات')
  assert.equal(translate('7:00 AM - 1:00 PM', 'ur'), '7:00 صبح تا 1:00 دوپہر')
  assert.equal(translate('Customer supplied text', 'ur'), 'Customer supplied text')
})

test('Urdu presentation preserves form values, links, and disabled controls', async () => {
  const bundle = await build({
    entryPoints: [fileURLToPath(new URL('../src/i18n/Language.jsx', import.meta.url))],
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
  const module = { exports: {} }
  new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(
    createRequire(import.meta.url),
    module,
    module.exports,
  )
  const { LanguageProvider, Localized, T } = module.exports
  const previous = globalThis.localStorage
  globalThis.localStorage = { getItem: () => 'ur' }
  try {
    const html = renderToStaticMarkup(
      React.createElement(
        LanguageProvider,
        null,
        React.createElement(
          'div',
          null,
          React.createElement(Localized, {
            as: 'input',
            placeholder: 'Enter username',
            value: 'staff-user',
            readOnly: true,
          }),
          React.createElement(
            Localized,
            { as: 'a', href: '/products?category=Seeds', 'aria-label': 'View products' },
            React.createElement(T, null, 'Products'),
          ),
          React.createElement(
            Localized,
            { as: 'button', disabled: true, title: 'Save changes' },
            React.createElement(T, null, 'Save changes'),
          ),
          React.createElement(
            'select',
            { defaultValue: 'Seeds' },
            React.createElement(
              'option',
              { value: 'Seeds' },
              React.createElement(T, null, 'Seeds'),
            ),
          ),
        ),
      ),
    )
    assert.match(html, /placeholder="صارف نام لکھیں"/)
    assert.match(html, /value="staff-user"/)
    assert.match(html, /href="\/products\?category=Seeds"/)
    assert.match(html, /aria-label="مصنوعات دیکھیں"/)
    assert.match(html, /disabled=""/)
    assert.match(html, /value="Seeds" selected="">بیج/)
  } finally {
    if (previous === undefined) delete globalThis.localStorage
    else globalThis.localStorage = previous
  }
})

test('all static interface copy has Urdu translations in public and admin screens', async () => {
  const missing = new Set()
  const check = (value) => {
    const key = value.trim().replace(/\s+/g, ' ')
    if (/[a-zA-Z]{2}/.test(key) && !/^https?:|@/.test(key) && !urduDictionary[key]) missing.add(key)
  }
  const walk = (node, parent) => {
    if (!node || typeof node !== 'object') return
    if (node.type === 'JSXText') check(node.value)
    if (
      node.type === 'StringLiteral' &&
      (parent?.type === 'JSXExpressionContainer' ||
        (parent?.type === 'JSXAttribute' &&
          ['alt', 'title', 'aria-label', 'placeholder'].includes(parent.name.name)))
    )
      check(node.value)
    const checkResult = (expression) => {
      if (!expression) return
      if (expression.type === 'StringLiteral') check(expression.value)
      if (expression.type === 'ConditionalExpression') {
        checkResult(expression.consequent)
        checkResult(expression.alternate)
      }
      if (expression.type === 'LogicalExpression') checkResult(expression.right)
    }
    if (node.type === 'JSXElement' && node.openingElement.name.name === 'T') {
      node.children.forEach((child) => {
        if (child.type === 'JSXExpressionContainer') checkResult(child.expression)
      })
    }
    for (const [key, value] of Object.entries(node)) {
      if (['loc', 'start', 'end'].includes(key)) continue
      if (Array.isArray(value)) value.forEach((child) => walk(child, node))
      else if (value && typeof value === 'object') walk(value, node)
    }
  }
  const scan = async (directory) => {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory)
      if (entry.isDirectory() && entry.name !== 'i18n') await scan(url)
      else if (entry.name.endsWith('.jsx'))
        walk(parse(await readFile(url, 'utf8'), { sourceType: 'module', plugins: ['jsx'] }))
    }
  }
  await scan(new URL('../src/', import.meta.url))
  assert.deepEqual([...missing], [])
})

test('English and Urdu document titles render through Helmet without a React child wrapper', async () => {
  const result = await build({
    stdin: {
      contents:
        "export { default as SEO } from './src/components/common/SEO.jsx'; export { LanguageProvider } from './src/i18n/Language.jsx'",
      resolveDir: fileURLToPath(new URL('../', import.meta.url)),
    },
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    packages: 'external',
    jsx: 'automatic',
    define: { 'import.meta.env': '{}' },
    plugins: [
      {
        name: 'settings-fixture',
        setup(builder) {
          builder.onResolve({ filter: /hooks\/useSiteSettings$/ }, () => ({
            path: 'settings',
            namespace: 'fixture',
          }))
          builder.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({
            contents:
              'export const useSiteSettings = () => ({siteName:"Bismillah Spray Center", urduTranslations: []})',
          }))
        },
      },
    ],
  })
  const module = { exports: {} }
  new Function('require', 'module', 'exports', result.outputFiles[0].text)(
    createRequire(import.meta.url),
    module,
    module.exports,
  )
  const { SEO, LanguageProvider } = module.exports
  const previous = globalThis.localStorage
  try {
    for (const locale of ['en', 'ur']) {
      globalThis.localStorage = { getItem: () => locale }
      const context = {}
      renderToStaticMarkup(
        React.createElement(
          HelmetProvider,
          { context },
          React.createElement(
            LanguageProvider,
            null,
            React.createElement(SEO, {
              title: 'Products',
              canonical: 'https://example.com/products',
            }),
          ),
        ),
      )
      assert.match(context.helmet.title.toString(), locale === 'ur' ? /مصنوعات/ : /Products/)
    }
  } finally {
    if (previous === undefined) delete globalThis.localStorage
    else globalThis.localStorage = previous
  }
})
