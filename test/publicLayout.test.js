import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import postcss from 'postcss'

const readSource = (path) => readFile(new URL(path, import.meta.url), 'utf8')

test('public routes share a centered, responsive page-guidance layout', async () => {
  const [routes, layout, stylesheet] = await Promise.all([
    readSource('../src/routes/AppRoutes.jsx'),
    readSource('../src/layouts/MainLayout.jsx'),
    readSource('../src/styles/searchReadiness.css'),
  ])
  assert.match(routes, /element=\{<MainLayout \/>/)
  assert.match(layout, /<PageGuidance \/>/)

  const css = postcss.parse(stylesheet)
  const guidance = css.nodes.find(
    (node) => node.type === 'rule' && node.selector === '.page-guidance',
  )
  const properties = Object.fromEntries(guidance.nodes.map(({ prop, value }) => [prop, value]))
  assert.equal(properties['grid-template-columns'], 'minmax(0, 1fr)')
  assert.equal(properties.width, '100%')
  assert.equal(properties['max-width'], '72rem')
  assert.equal(properties['margin-inline'], 'auto')

  const desktop = css.nodes.find(
    (node) => node.type === 'atrule' && node.params === '(min-width: 1024px)',
  )
  const desktopGrid = desktop.nodes.find(
    (node) => node.type === 'rule' && node.selector === '.page-guidance',
  )
  assert.equal(
    desktopGrid.nodes.find(({ prop }) => prop === 'grid-template-columns').value,
    'repeat(2, minmax(0, 1fr))',
  )
})

test('footer quick links stay stacked while the brand strip uses its horizontal layout', async () => {
  const footer = await readSource('../src/components/layout/Footer.jsx')
  assert.match(footer, /<div className="footer-links">\s*<h4[^>]*>\s*<T>Quick Links<\/T>/)
  assert.match(footer, /<div className="footer-links footer-brands">\s*<h4[^>]*>\s*<T>Brands<\/T>/)
})

test('related-page links reveal a directional icon on hover and keyboard focus', async () => {
  const [component, stylesheet] = await Promise.all([
    readSource('../src/components/common/PageGuidance.jsx'),
    readSource('../src/styles/searchReadiness.css'),
  ])
  assert.match(component, /className="page-guidance-link"/)
  assert.match(component, /page-guidance-link-icon/)
  assert.match(stylesheet, /\.page-guidance-link:is\(:hover, :focus-visible\)/)
  assert.match(stylesheet, /prefers-reduced-motion: reduce/)
  assert.match(stylesheet, /@media \(hover: none\)/)
})
