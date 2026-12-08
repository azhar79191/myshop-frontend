import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_PRODUCT_SORT,
  PRODUCT_SORT_OPTIONS,
  readProductFilters,
  updateProductParams,
} from '../src/utils/productFilters.js'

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
    sort: DEFAULT_PRODUCT_SORT,
  })

  test('catalog sorting is validated from the URL and retained in product requests', () => {
    for (const sort of PRODUCT_SORT_OPTIONS) {
      const filters = readProductFilters(new URLSearchParams({ sort }))
      assert.equal(filters.sort, sort)
      assert.equal(
        updateProductParams(new URLSearchParams(), { sort }).get('sort'),
        sort === DEFAULT_PRODUCT_SORT ? null : sort,
      )
    }
    assert.equal(
      readProductFilters(new URLSearchParams('sort=unsupported')).sort,
      DEFAULT_PRODUCT_SORT,
    )
    assert.equal(
      updateProductParams(new URLSearchParams('sort=name'), { sort: DEFAULT_PRODUCT_SORT }).has(
        'sort',
      ),
      false,
    )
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
