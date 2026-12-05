import { contentText } from './siteContent.js'
export function purchaseTerms(settings, locale) {
  const trust = settings.trust || {}
  const ur = locale === 'ur'
  const rows = [
    contentText(settings.collectionDetails, locale, settings),
    contentText(settings.deliveryAreas, locale, settings),
    contentText(settings.deliveryDetails, locale, settings),
    contentText(trust.paymentMethods, locale, settings),
  ].filter(Boolean)
  if (trust.returnsEnabled && trust.returnDays > 0)
    rows.push(
      ur
        ? `واپسی کی مدت ${trust.returnDays} دن ہے۔ ${trust.returnFees === 'FreeReturn' ? 'واپسی بلا معاوضہ ہے۔' : 'واپسی کا خرچ خریدار ادا کرتا ہے۔'} ${trust.returnMethod === 'ReturnInStore' ? 'مصنوعہ دکان پر واپس کریں۔' : 'مصنوعہ ڈاک کے ذریعے واپس کریں۔'}`
        : `The return window is ${trust.returnDays} days. ${trust.returnFees === 'FreeReturn' ? 'Returns are free.' : 'The customer pays return costs.'} ${trust.returnMethod === 'ReturnInStore' ? 'Return the item at the shop.' : 'Return the item by post.'}`,
    )
  if (trust.shippingEnabled)
    rows.push(
      ur
        ? `پاکستان میں مقررہ ترسیلی خرچ ${trust.shippingRate} پاکستانی روپے ہے۔ تیاری ${trust.handlingMin}–${trust.handlingMax} دن اور راستے کا وقت ${trust.transitMin}–${trust.transitMax} دن ہے۔`
        : `The Pakistan-wide delivery charge is PKR ${trust.shippingRate}. Handling takes ${trust.handlingMin}–${trust.handlingMax} days; transit takes ${trust.transitMin}–${trust.transitMax} days.`,
    )
  return rows
}
