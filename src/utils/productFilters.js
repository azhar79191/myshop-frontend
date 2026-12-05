export const readProductFilters = (params) => {
  const page = Number(params.get('page') || 1)
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    limit: 12,
    crop: params.get('crop') || '',
    category: params.get('category') || '',
    brand: params.get('brand') || '',
    search: params.get('search') || '',
  }
}

export const updateProductParams = (current, changes) => {
  const params = new URLSearchParams(current)
  Object.entries(changes).forEach(([key, value]) => {
    if (value && !(key === 'page' && value === 1)) params.set(key, String(value))
    else params.delete(key)
  })
  return params
}
