import assert from 'node:assert/strict'
import test from 'node:test'
import { readProductFilters, updateProductParams } from '../src/utils/productFilters.js'

test('filter changes preserve search and other active filters while resetting pagination', () => {
  const original = new URLSearchParams('search=cotton&brand=Acme&category=Seeds&page=4')
  const changed = updateProductParams(original, { category: 'Fertilizers', page: 1 })
  assert.deepEqual(readProductFilters(changed), {
    crop: '',
    search: 'cotton',
    brand: 'Acme',
    category: 'Fertilizers',
    page: 1,
    limit: 12,
  })
  assert.equal(original.get('page'), '4')
  const next = updateProductParams(changed, { page: 2 })
  assert.equal(readProductFilters(next).page, 2)
  assert.equal(readProductFilters(original).page, 4)
  assert.equal(readProductFilters(updateProductParams(next, { search: '' })).search, '')
})

test('invalid URL pages fall back to the first page', () => {
  for (const value of ['abc', '-1', '0', '1.5', 'Infinity', '9007199254740992']) {
    assert.equal(readProductFilters(new URLSearchParams({ page: value })).page, 1)
  }
})
