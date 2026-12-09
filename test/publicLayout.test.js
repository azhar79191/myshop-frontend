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

test('footer quick links stay stacked and the brand heading sits above its links', async () => {
  const [footer, stylesheet] = await Promise.all([
    readSource('../src/components/layout/Footer.jsx'),
    readSource('../src/styles/footer.css'),
  ])
  const css = postcss.parse(stylesheet)
  assert.match(footer, /<div className="footer-links">\s*<h4[^>]*>\s*<T>Quick Links<\/T>/)
  assert.match(footer, /<div className="footer-links footer-brands">\s*<h4[^>]*>\s*<T>Brands<\/T>/)
  const brands = css.nodes.find(
    (node) => node.type === 'rule' && node.selector === '.site-footer .footer-brands',
  )
  const brandList = css.nodes.find(
    (node) => node.type === 'rule' && node.selector === '.site-footer .footer-brands ul',
  )
  assert.equal(brands.nodes.find(({ prop }) => prop === 'display').value, 'block')
  assert.equal(brandList.nodes.find(({ prop }) => prop === 'display').value, 'flex')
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

test('public pages share the airy header and responsive editorial service grid', async () => {
  const [stylesheet, servicesGrid, serviceCard] = await Promise.all([
    readSource('../src/styles/design.css'),
    readSource('../src/pages/Services/components/ServicesGrid.jsx'),
    readSource('../src/components/cards/ServiceCard.jsx'),
  ])
  const css = postcss.parse(stylesheet)
  const pageHeader = css.nodes.find(
    (node) => node.type === 'rule' && node.selector === '.harvest-site .page-header',
  )
  const heading = css.nodes.find(
    (node) =>
      node.type === 'rule' && node.selector === '.harvest-site main :is(h1, h2, h3, h4, h5, h6)',
  )
  assert.match(
    pageHeader.nodes.find(({ prop }) => prop === 'background').value,
    /public-surface-soft/,
  )
  assert.equal(
    heading.nodes.find(({ prop }) => prop === 'font-family').value,
    'Inter, system-ui, sans-serif',
  )
  assert.match(servicesGrid, /services-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3/)
  assert.match(serviceCard, /className="service-book-link"/)
  assert.match(stylesheet, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(stylesheet, /@media \(max-width: 767px\)/)
})

test('public icon and text hover motion respects reduced-motion preferences', async () => {
  const stylesheet = await readSource('../src/styles/globals.css')
  assert.match(stylesheet, /prefers-reduced-motion: no-preference/)
  assert.match(stylesheet, /\.service-book-link[\s\S]*?svg/)
  assert.match(stylesheet, /\.page-guidance-link[\s\S]*?svg/)
  assert.match(stylesheet, /:is\(:hover, :focus-within\)[\s\S]*?h3/)
  assert.match(stylesheet, /@media \(hover: hover\) and \(prefers-reduced-motion: no-preference\)/)
})
