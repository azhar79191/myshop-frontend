import assert from 'node:assert/strict'
import test from 'node:test'
import { productAvailability } from '../src/utils/productPresentation.js'
import { matchesFaqSearch } from '../src/utils/faqSearch.js'
import { refreshQuoteMetadata } from '../src/utils/quoteBasket.js'
import { translate } from '../src/i18n/translate.js'

test('catalog prices exclude unavailable packs and reflect pack availability', () => {
  const product = {
    stockStatus: 'In Stock',
    sizes: [
      { size: 'small', price: 100, stockStatus: 'Out of Stock' },
      { size: 'large', price: 500, stockStatus: 'Low Stock' },
    ],
  }
  assert.deepEqual(productAvailability(product), { startingPrice: 500, stockStatus: 'Low Stock' })
  assert.deepEqual(productAvailability({ ...product, sizes: product.sizes.slice(0, 1) }), {
    startingPrice: null,
    stockStatus: 'Out of Stock',
  })
  assert.deepEqual(
    productAvailability({
      stockStatus: 'In Stock',
      sizes: [{ price: '0' }, { price: 'invalid' }, { price: '700' }],
    }),
    { startingPrice: 700, stockStatus: 'In Stock' },
  )
  assert.deepEqual(productAvailability({ sizes: null, stockStatus: 'Out of Stock' }), {
    startingPrice: null,
    stockStatus: 'Out of Stock',
  })
})

test('FAQ search uses displayed Urdu copy including CMS overrides', () => {
  const faq = { question: 'Products', answer: 'Seeds' }
  const urdu = (value) => translate(value, 'ur')
  assert.equal(matchesFaqSearch(faq, ' بیج ', urdu), true)
  assert.equal(matchesFaqSearch(faq, 'seeds', urdu), false)
  assert.equal(matchesFaqSearch(faq, 'SEEDS'), true)
  assert.equal(matchesFaqSearch(faq, '   ', urdu), true)
  assert.equal(
    matchesFaqSearch(faq, 'گندم', (value) =>
      translate(value, 'ur', [{ original: 'Seeds', translation: 'گندم' }]),
    ),
    true,
  )
})

test('quote completion preserves edits made after the submitted snapshot', () => {
  const checked = [
    { key: 'seed:1kg', name: 'Updated seed', quantity: 2, image: '/seed.jpg' },
    { key: 'removed:1kg', name: 'Removed' },
  ]
  const current = [
    { key: 'seed:1kg', name: 'Seed', quantity: 8 },
    { key: 'new:5kg', name: 'New pack', quantity: 1 },
  ]
  const refreshed = refreshQuoteMetadata(current, checked)
  assert.equal(refreshed[0].quantity, 8)
  assert.equal(refreshed[0].name, 'Updated seed')
  assert.equal(refreshed[0].image, '/seed.jpg')
  assert.deepEqual(refreshed[1], current[1])
  assert.equal(refreshed.length, 2)
  assert.equal(current[0].name, 'Seed')
})

import { formatPrice } from '../src/utils/helpers.js'
test('customer and staff prices preserve agreed fractional rupees', () => {
  assert.match(formatPrice(30.5), /30\.5/)
  assert.match(formatPrice(100.01), /100\.01/)
  assert.doesNotMatch(formatPrice(100), /\.00/)
})
