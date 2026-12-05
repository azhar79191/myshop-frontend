import auditUr from './urAudit.js'
import selectUr from './urSelect.js'
import reliabilityUr from './urReliability.js'
import contentUr from './urContent.js'
import journeyUr from './urJourneys.js'
import baseUr from './ur.js'
import extraUr from './urExtra.js'
import completeUr from './urComplete.js'
import farmerUr from './urFarmerTools.js'
import seoUr from './urSeo.js'

export const urduDictionary = {
  ...auditUr,
  ...baseUr,
  ...extraUr,
  ...completeUr,
  ...farmerUr,
  ...seoUr,
  ...journeyUr,
  ...contentUr,
  ...reliabilityUr,
  ...selectUr,
}
export const normalizeTranslationKey = (value) => value.trim().replace(/\s+/g, ' ')
const urduTimePeriod = (time, period) => {
  const hour = Number(time.split(':')[0])
  if (period.toUpperCase() === 'AM') return hour >= 5 && hour < 12 ? 'صبح' : 'رات'
  return hour === 12 || hour < 4 ? 'دوپہر' : hour < 7 ? 'شام' : 'رات'
}

export function translate(value, locale, overrides = []) {
  if (locale !== 'ur' || typeof value !== 'string') return value
  const key = normalizeTranslationKey(value)
  const custom = overrides.find(
    (item) => item && normalizeTranslationKey(item.original || '') === key,
  )?.translation
  let result = custom || urduDictionary[key]
  if (!result) {
    const testimonial = key.match(/^Show testimonial (\d+)$/)
    const tip = key.match(/^Show crop tip (\d+)$/)
    const quote = key.match(/^Quote \((\d+)\)$/)
    const page = key.match(/^Page (\d+)(?: of (\d+))?$/)
    const filter = key.match(/^Remove (.+) filter$/)
    const pack = key.match(/^Availability for pack (\d+)$/)
    const inquiries = key.match(/^(\d+) new inquiries$/)
    const media = key.match(/^(Play video|View photo): (.+)$/)
    const count = key.match(/^Showing (\d+) of (\d+) products$/)
    const unavailable = key.match(
      /^(.+): this pack is unavailable\. Remove it or choose another pack\.$/,
    )
    const saved = key.match(/^Last saved (.+) by (.+)$/)
    const metric = key.match(/^(\d+) (contacts|products)$/)
    const hours = key.match(/^(\d{1,2}:\d{2})\s*(AM|PM)\s*[-–—]\s*(\d{1,2}:\d{2})\s*(AM|PM)$/i)
    const enlarge = key.match(/^Enlarge image of (.+)$/)
    const productImage = key.match(/^View product image (\d+)$/)
    const stars = key.match(/^([\d.]+) out of 5 stars$/)
    const homeLink = key.match(/^(.+) home$/)
    if (testimonial) result = `رائے ${testimonial[1]} دکھائیں`
    else if (tip) result = `فصل کا مشورہ ${tip[1]} دکھائیں`
    else if (quote) result = `قیمت کی درخواست (${quote[1]})`
    else if (page) result = page[2] ? `صفحہ ${page[1]}، کل ${page[2]}` : `صفحہ ${page[1]}`
    else if (filter) result = `${translate(filter[1], locale, overrides)} کا فلٹر ہٹائیں`
    else if (pack) result = `پیک ${pack[1]} کی دستیابی`
    else if (inquiries) result = `${inquiries[1]} نئی درخواستیں`
    else if (media)
      result = `${urduDictionary[media[1]]}: ${translate(media[2], locale, overrides)}`
    else if (count) result = `کل ${count[2]} مصنوعات میں سے ${count[1]} دکھائی جارہی ہیں`
    else if (unavailable)
      result = `${translate(unavailable[1], locale, overrides)}: یہ پیک دستیاب نہیں۔ اسے ہٹائیں یا دوسرا پیک منتخب کریں۔`
    else if (saved) result = `آخری بار ${saved[1]} کو ${saved[2]} نے محفوظ کیا`
    else if (metric) result = `${metric[1]} ${metric[2] === 'contacts' ? 'رابطے' : 'مصنوعات'}`
    else if (hours)
      result = `${hours[1]} ${urduTimePeriod(hours[1], hours[2])} تا ${hours[3]} ${urduTimePeriod(hours[3], hours[4])}`
    else if (enlarge) result = `${translate(enlarge[1], locale, overrides)} کی بڑی تصویر دیکھیں`
    else if (productImage) result = `مصنوعہ کی تصویر ${productImage[1]} دیکھیں`
    else if (stars) result = `۵ میں سے ${stars[1]} ستارے`
    else if (homeLink) result = `${translate(homeLink[1], locale, overrides)} کا مرکزی صفحہ`
    else if (key.startsWith('Reference:')) result = key.replace('Reference:', 'حوالہ نمبر:')
    else if (key.startsWith('Your request has been submitted. Keep reference'))
      result = key
        .replace(
          'Your request has been submitted. Keep reference',
          'آپ کی درخواست بھیج دی گئی۔ یہ حوالہ نمبر محفوظ رکھیں:',
        )
        .replace(
          'Our team will confirm the date and service details.',
          'ہماری ٹیم تاریخ اور خدمت کی تفصیلات کی تصدیق کرے گی۔',
        )
  }
  if (!result) return value
  // Preserve spaces around inline emphasis, links, and interpolated values.
  return `${value.match(/^\s*/)[0]}${result}${value.match(/\s*$/)[0]}`
}
