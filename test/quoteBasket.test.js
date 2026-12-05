import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeQuoteItems, quoteMessage } from '../src/utils/quoteBasket.js'
import { validateContactForm } from '../src/utils/validations.js'
const item = { productId: '507f1f77bcf86cd799439011', name: 'Seed', size: '1kg', quantity: 2 }
test('persisted quote baskets reject malformed entries, deduplicate packs and bound quantities', () => {
  assert.deepEqual(normalizeQuoteItems({}), [])
  const entries = normalizeQuoteItems([
    item,
    item,
    { ...item, size: '5kg', quantity: Infinity },
    { ...item, productId: 'invalid' },
  ])
  assert.equal(entries.length, 2)
  assert.equal(entries[0].quantity, 2)
  assert.equal(entries[1].quantity, 999)
  assert.equal(normalizeQuoteItems([{ ...item, quantity: -5 }])[0].quantity, 1)
  assert.match(quoteMessage(entries), /1kg × 2/)
})
test('contacts support phone-only or email-only replies and enforce the selected channel', () => {
  const base = { name: 'Farmer', subject: 'Product quote', message: 'Please confirm availability' }
  assert.equal(
    validateContactForm({ ...base, phone: '03001234567', preferredContact: 'whatsapp' }).isValid,
    true,
  )
  assert.equal(
    validateContactForm({ ...base, email: 'farmer@example.com', preferredContact: 'email' })
      .isValid,
    true,
  )
  assert.equal(validateContactForm({ ...base }).isValid, false)
  assert.equal(
    validateContactForm({ ...base, email: 'farmer@example.com', preferredContact: 'phone' })
      .isValid,
    false,
  )
})
