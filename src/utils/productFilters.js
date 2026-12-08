export const DEFAULT_PRODUCT_SORT = '-createdAt'
export const PRODUCT_SORT_OPTIONS = [
  '-createdAt',
  'createdAt',
  'name',
  '-name',
  'sizes.price',
  '-sizes.price',
]

export const readProductFilters = (params) => {
  const page = Number(params.get('page') || 1)
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    limit: 12,
    sort: PRODUCT_SORT_OPTIONS.includes(params.get('sort'))
      ? params.get('sort')
      : DEFAULT_PRODUCT_SORT,
    crop: params.get('crop') || '',
    category: params.get('category') || '',
    brand: params.get('brand') || '',
    search: params.get('search') || '',
  }
}

export const updateProductParams = (current, changes) => {
  const params = new URLSearchParams(current)
  Object.entries(changes).forEach(([key, value]) => {
    if (
      value &&
      !(key === 'page' && value === 1) &&
      !(key === 'sort' && value === DEFAULT_PRODUCT_SORT)
    )
      params.set(key, String(value))
    else params.delete(key)
  })
  return params
}
