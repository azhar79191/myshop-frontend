import assert from 'node:assert/strict'
import test from 'node:test'
import { webcrypto } from 'node:crypto'
import { normalizeStatistics } from '../src/utils/businessStatistics.js'
import { siteStat } from '../src/utils/siteContent.js'
import {
  pendingQuoteAttempt,
  canonicalQuotePayload,
  clearPendingQuote,
} from '../src/utils/pendingQuote.js'

test('deleting and reordering counters never relabels another statistic', () => {
  const rows = normalizeStatistics([
    { number: '8+', label: 'Years of Service' },
    { number: '500+', label: 'Happy Farmers' },
    { number: '50+', label: 'Products' },
    { number: '8+', label: 'Brand Partners' },
  ])
  const settings = { aboutStats: rows.filter((row) => row.id !== 'years').reverse() }
  assert.equal(siteStat(settings, 0), '')
  assert.equal(siteStat(settings, 1), '500+')
  assert.equal(siteStat(settings, 2), '50+')
  settings.aboutStats.find((row) => row.id === 'farmers').label = 'Renamed counter'
  assert.equal(siteStat(settings, 1), '500+')
  assert.deepEqual(
    normalizeStatistics(rows).map((row) => row.id),
    ['years', 'farmers', 'products', 'brands'],
  )
})

test('quote identifiers survive a refresh without storing customer contact details', async () => {
  const data = new Map(),
    storage = {
      getItem: (key) => data.get(key),
      setItem: (key, value) => data.set(key, value),
      removeItem: (key) => data.delete(key),
    }
  const payload = {
    name: 'Farmer',
    phone: '0300 1234567',
    fulfillment: 'collection',
    location: '',
    items: [{ productId: '507f1f77bcf86cd799439011', size: '1kg', quantity: 2 }],
  }
  const first = await pendingQuoteAttempt(payload, { storage, now: 1000, cryptoApi: webcrypto })
  const refreshed = await pendingQuoteAttempt(
    { ...payload, name: ' Farmer ', phone: '03001234567' },
    { storage, now: 2000, cryptoApi: webcrypto },
  )
  assert.equal(first.requestId, refreshed.requestId)
  assert.doesNotMatch([...data.values()].join(''), /Farmer|03001234567|1kg/)
  const changed = await pendingQuoteAttempt(
    { ...payload, items: [{ ...payload.items[0], quantity: 3 }] },
    { storage, now: 3000, cryptoApi: webcrypto },
  )
  assert.notEqual(changed.requestId, first.requestId)
  const expired = await pendingQuoteAttempt(payload, {
    storage,
    now: 1000 + 25 * 60 * 60 * 1000,
    cryptoApi: webcrypto,
  })
  assert.notEqual(expired.requestId, first.requestId)
  clearPendingQuote(storage)
  assert.equal(data.size, 0)
  assert.equal(canonicalQuotePayload(payload).phone, '03001234567')
})

test('blocked browser storage retains in-memory retry protection', async () => {
  const storage = {
    getItem() {
      throw new Error('blocked')
    },
    setItem() {
      throw new Error('blocked')
    },
  }
  const payload = {
    name: 'Farmer',
    phone: '03001234567',
    fulfillment: 'undecided',
    location: '',
    items: [],
  }
  const previous = await pendingQuoteAttempt(payload, { storage, cryptoApi: webcrypto })
  const retry = await pendingQuoteAttempt(payload, { storage, previous, cryptoApi: webcrypto })
  assert.equal(previous.requestId, retry.requestId)
})
