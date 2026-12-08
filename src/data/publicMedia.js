export const PUBLIC_MEDIA_PAGE_SIZE = 12

export const supportsPublicMediaFilters = (pagination) =>
  Number.isSafeInteger(pagination?.total) &&
  pagination.total >= 0 &&
  Number.isSafeInteger(pagination?.filteredTotal) &&
  pagination.filteredTotal >= 0

export const publicMediaParams = (query = {}, page = 1) => {
  if (!Number.isSafeInteger(page) || page < 1)
    throw Object.assign(new Error('Invalid media page'), { statusCode: 400 })
  const params = new URLSearchParams({
    page: String(page),
    limit: String(PUBLIC_MEDIA_PAGE_SIZE),
    isActive: 'true',
  })
  for (const key of ['category', 'type']) {
    const value = query[key]
    if (value === undefined || value === '') continue
    if (typeof value !== 'string' || value.length > 100)
      throw Object.assign(new Error('Invalid media filter'), { statusCode: 400 })
    if (key === 'type' && !['image', 'video'].includes(value))
      throw Object.assign(new Error('Invalid media type'), { statusCode: 400 })
    params.set(key, value)
  }
  return params
}
