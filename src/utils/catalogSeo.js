import { translate } from '../i18n/translate.js'
import { pageMetadata } from './siteContent.js'
export function catalogLanding(search, settings, locale = 'en') {
  const params = search instanceof URLSearchParams ? search : new URLSearchParams(search)
  const category = params.get('category')?.trim()
  if (
    (category && category.length > 100) ||
    ['search', 'brand', 'crop'].some((key) => params.has(key))
  )
    return null
  const allowed = settings.categories?.products || []
  if (category && !allowed.includes(category)) return null
  const number = Number(params.get('page'))
  const page = Number.isSafeInteger(number) && number > 1 ? number : null
  if (!category) {
    if (!page) return null
    const base = pageMetadata(settings, '/products', locale)
    return {
      ...base,
      title: base.title + (locale === 'ur' ? ' — صفحہ ' : ' — Page ') + page,
      description:
        (locale === 'ur' ? 'مصنوعات کی فہرست کا صفحہ ' : 'Catalogue page ') +
        page +
        '. ' +
        base.description,
    }
  }
  const name = translate(category, locale, settings.urduTranslations)
  const siteName = settings.siteName || 'Bismillah Spray Center'
  return locale === 'ur'
    ? {
        title: name + ' – ' + siteName + (page ? ' — صفحہ ' + page : ''),
        description:
          siteName +
          ' منچن آباد پر ' +
          name +
          ' کے پیک سائز اور دستیابی دیکھیں۔ موجودہ قیمت اور آرڈر کے لیے رابطہ کریں۔',
      }
    : {
        title:
          category +
          ' in Minchinabad, Bahawalnagar – ' +
          siteName +
          (page ? ' — Page ' + page : ''),
        description:
          'Buy ' +
          category.toLowerCase() +
          ' in Minchinabad from ' +
          siteName +
          '. Genuine products, competitive prices. Contact us for availability and current rates.',
      }
}
