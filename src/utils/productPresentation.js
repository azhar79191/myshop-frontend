import { translate } from '../i18n/translate.js'
import { localizedPath } from './localePaths.js'
import { siteOrigin } from './seoMetadata.js'

// Label fallback text when a catalogue entry uses a different language from its page.
export const productTextLanguage = (value) => (/[\u0600-\u06ff]/.test(value || '') ? 'ur' : 'en')

export function localizedProduct(product, locale, overrides = []) {
  const translated =
    locale === 'ur'
      ? Object.fromEntries(
          Object.entries(product.translations?.ur || {}).filter(
            ([, value]) => typeof value === 'string' && value.trim(),
          ),
        )
      : {}
  const result = { ...product, ...translated }
  return {
    ...result,
    name: translate(result.name, locale, overrides),
    description: translate(result.description, locale, overrides),
    usage: translate(result.usage, locale, overrides),
  }
}
export const preferredPackIndex = (product) =>
  Math.max(
    0,
    product.sizes?.findIndex(
      (pack) => (pack.stockStatus || product.stockStatus) !== 'Out of Stock',
    ) ?? 0,
  )
export const boundedQuantity = (value) => Math.min(999, Math.max(1, Math.trunc(Number(value)) || 1))
export function productAvailability(product) {
  const packs = Array.isArray(product.sizes) ? product.sizes : []
  const available = packs.filter(
    (pack) => (pack.stockStatus || product.stockStatus) !== 'Out of Stock',
  )
  const prices = available
    .map((pack) => Number(pack.price))
    .filter((price) => Number.isFinite(price) && price > 0)
  return {
    startingPrice: prices.length ? Math.min(...prices) : null,
    stockStatus:
      packs.length && !available.length
        ? 'Out of Stock'
        : available.some((pack) => (pack.stockStatus || product.stockStatus) === 'In Stock')
          ? 'In Stock'
          : available.length
            ? available[0].stockStatus || product.stockStatus
            : product.stockStatus,
  }
}
export const productPageUrl = (product, locale, base) =>
  siteOrigin(base) +
  localizedPath(`/products/${encodeURIComponent(product.slug || product._id)}`, locale)
export function productInquiry({ product, pack, quantity = 1, locale = 'en', base }) {
  const display = localizedProduct(product, locale)
  const count = boundedQuantity(quantity)
  const lines =
    locale === 'ur'
      ? [
          'السلام علیکم! مجھے اس مصنوعہ کے بارے میں معلومات چاہیے:',
          `مصنوعہ: ${display.name}`,
          pack?.size && `پیک کا سائز: ${pack.size}`,
          `تعداد: ${count}`,
          'براہ کرم موجودہ قیمت اور دستیابی کی تصدیق کریں۔',
        ]
      : [
          'Assalamualaikum! I would like to enquire about:',
          `Product: ${display.name}`,
          pack?.size && `Pack size: ${pack.size}`,
          `Quantity: ${count}`,
          'Please confirm the current price and availability.',
        ]
  const url = new URL(productPageUrl(product, locale, base))
  if (pack?.size) url.searchParams.set('pack', pack.size)
  if (count > 1) url.searchParams.set('qty', String(count))
  return [...lines.filter(Boolean), url.href].join('\n')
}
export function initialProduct(id, doc = globalThis.document) {
  try {
    const product = JSON.parse(doc?.getElementById('bsc-product-data')?.textContent || 'null')
    return product && typeof product.name === 'string' && [product._id, product.slug].includes(id)
      ? product
      : null
  } catch {
    return null
  }
}
