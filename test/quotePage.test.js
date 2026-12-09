import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import postcss from 'postcss'

const readSource = (path) => readFile(new URL(path, import.meta.url), 'utf8')

test('quote item images stay inside their grid cell instead of inheriting workflow flex widths', async () => {
  const [component, stylesheet] = await Promise.all([
    readSource('../src/pages/Quote/index.jsx'),
    readSource('../src/pages/Quote/quote.css'),
  ])
  const css = postcss.parse(stylesheet)
  const quoteDivs = css.nodes.find(
    (node) => node.type === 'rule' && node.selector === '.quote-page .quote-row > div',
  )
  const image = css.nodes.find(
    (node) => node.type === 'rule' && node.selector === '.quote-page .quote-product-image',
  )
  const imageContents = css.nodes.find(
    (node) => node.type === 'rule' && node.selector === '.quote-page .quote-product-image img',
  )

  assert.match(component, /className="quote-items-heading"/)
  assert.equal(quoteDivs.nodes.find(({ prop }) => prop === 'min-width').value, '0')
  assert.equal(image.nodes.find(({ prop }) => prop === 'overflow').value, 'hidden')
  assert.equal(imageContents.nodes.find(({ prop }) => prop === 'max-width').value, '100%')
  assert.equal(imageContents.nodes.find(({ prop }) => prop === 'object-fit').value, 'contain')
  assert.match(stylesheet, /@media \(max-width: 600px\)/)
})
