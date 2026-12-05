import assert from 'node:assert/strict'
import test from 'node:test'
import {
  journeyEvent,
  journeyPlacement,
  trackJourney,
  flushJourneyEvents,
} from '../src/utils/journeyAnalytics.js'

test('journey events include bounded counts but never search text or customer information', () => {
  assert.deepEqual(
    journeyEvent('product_search', {
      placement: 'catalog',
      locale: 'ur',
      result_count: 0,
      search_length: 20,
      has_filters: true,
      search_term: '03001234567',
      phone: '03001234567',
      name: 'Farmer',
      reference: 'secret',
      location: 'Village',
      message: 'private',
    }),
    {
      name: 'product_search',
      params: {
        placement: 'catalog',
        locale: 'ur',
        result_count: 0,
        search_length: 20,
        has_filters: true,
      },
    },
  )
  assert.equal(journeyEvent('arbitrary_event'), null)
  assert.deepEqual(
    journeyEvent('quote_submit', {
      item_count: Infinity,
      locale: 'arbitrary',
      placement: 'private',
    }),
    { name: 'quote_submit', params: {} },
  )
  assert.equal(journeyPlacement('/ur/products/seed'), 'product')
  assert.equal(journeyPlacement('/en'), 'home')
})
test('analytics skips admin routes and cannot interrupt submissions if the provider fails', () => {
  const original = globalThis.window
  const calls = []
  try {
    globalThis.window = {
      location: { pathname: '/admin/quotes' },
      gtag: (...args) => calls.push(args),
    }
    trackJourney('quote_submit', { item_count: 2 })
    assert.equal(calls.length, 0)
    window.location.pathname = '/ur/quote'
    trackJourney('quote_submit', { item_count: 2 })
    assert.deepEqual(calls[0], ['event', 'quote_submit', { item_count: 2 }])
    window.gtag = () => {
      throw new Error('Provider failed')
    }
    assert.doesNotThrow(() => trackJourney('quote_submit'))
  } finally {
    if (original === undefined) delete globalThis.window
    else globalThis.window = original
  }
})

test('early analytics events wait only in a bounded in-memory queue', () => {
  const original = globalThis.window
  const calls = []
  try {
    globalThis.window = { location: { pathname: '/en/quote' } }
    for (let index = 0; index < 30; index++)
      trackJourney('quote_submit', { item_count: index, phone: 'private' })
    window.gtag = (...args) => calls.push(args)
    flushJourneyEvents()
    assert.equal(calls.length, 20)
    assert.deepEqual(calls[0], ['event', 'quote_submit', { item_count: 0 }])
    flushJourneyEvents()
    assert.equal(calls.length, 20)
  } finally {
    if (original === undefined) delete globalThis.window
    else globalThis.window = original
  }
})
