import { escapeHtml } from './seoMetadata.js'
import { localizedPath } from './localePaths.js'
import { localizedProduct, productTextLanguage } from './productPresentation.js'
import { translate } from '../i18n/translate.js'
import { DEFAULT_PRODUCT_SORT, PRODUCT_SORT_OPTIONS } from './productFilters.js'

export const catalogParams = (query) => {
  const params = new URLSearchParams({
    limit: '12',
    available: 'true',
    sort: DEFAULT_PRODUCT_SORT,
  })
  for (const key of ['page', 'search', 'category', 'brand', 'crop', 'sort']) {
    const value = query[key]
    if (value === undefined) continue
    if (typeof value !== 'string' || value.length > 200)
      throw Object.assign(new Error('Invalid catalog filter'), { statusCode: 400 })
    if (
      key === 'page' &&
      (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1)
    )
      throw Object.assign(new Error('Invalid catalog page'), { statusCode: 400 })
    if (key === 'sort' && !PRODUCT_SORT_OPTIONS.includes(value))
      throw Object.assign(new Error('Invalid catalog sort'), { statusCode: 400 })
    if (value) params.set(key, value)
  }
  return params
}

export function catalogHtml(result, query, locale, settings) {
  if (!Array.isArray(result.data)) throw new Error('Invalid catalog response')
  const t = (value) => translate(value, locale, settings.urduTranslations)
  const e = (value) => escapeHtml(value || '')
  const path = localizedPath('/products', locale)
  const items = result.data
    .map((product) => {
      const view = localizedProduct(product, locale, settings.urduTranslations)
      const key = product.slug || product._id
      if (typeof key !== 'string' || !key) return ''
      return `<li><article><h2 lang="${productTextLanguage(view.name)}"><a href="${path}/${encodeURIComponent(key)}">${e(view.name)}</a></h2><p lang="${productTextLanguage(view.description)}">${e(view.description)}</p></article></li>`
    })
    .join('')
  const pagination = result.pagination || {}
  const current = Number(pagination.currentPage || query.get('page') || 1)
  const total = Number(pagination.totalPages || 1)
  const pageLink = (page, label) => {
    const params = new URLSearchParams(query)
    params.delete('limit')
    params.delete('available')
    if (page > 1) params.set('page', String(page))
    else params.delete('page')
    return `<a href="${e(path + (params.size ? '?' + params : ''))}">${e(t(label))}</a>`
  }
  const navigation =
    Number.isSafeInteger(current) && Number.isSafeInteger(total)
      ? `<nav aria-label="${e(t('Pagination'))}">${current > 1 ? pageLink(current - 1, 'Prev') : ''} ${current < total ? pageLink(current + 1, 'Next') : ''}</nav>`
      : ''
  const categories = (settings.categories?.products || [])
    .map((category) => {
      const params = new URLSearchParams({ category })
      const sort = query.get('sort')
      if (sort && sort !== DEFAULT_PRODUCT_SORT) params.set('sort', sort)
      return '<a href="' + e(path + '?' + params) + '">' + e(t(category)) + '</a>'
    })
    .join(' · ')
  return (
    (categories
      ? '<nav aria-label="' + e(t('Product categories')) + '">' + categories + '</nav>'
      : '') +
    (items ? `<ul>${items}</ul>` : `<p>${e(t('No products found matching your criteria.'))}</p>`) +
    navigation
  )
}
