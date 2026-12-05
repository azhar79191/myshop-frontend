// Only known placeholders are substituted; URLs are supplied by the application.
export function whatsappMessage({ settings, pathname = '/', locale = 'en', origin = '' }) {
  const service = pathname.startsWith('/services')
  const template =
    locale === 'ur'
      ? settings.contact?.whatsappMessageUr ||
        'السلام علیکم! مجھے {business} سے {page} کے بارے میں معلومات چاہیے۔'
      : settings.contact?.whatsappMessage ||
        'Assalamualaikum! I would like help from {business} with {page}.'
  const page = service
    ? locale === 'ur'
      ? 'زرعی خدمات'
      : 'agricultural services'
    : pathname.startsWith('/products')
      ? locale === 'ur'
        ? 'مصنوعات'
        : 'products'
      : locale === 'ur'
        ? 'مصنوعات اور خدمات'
        : 'products and services'
  const values = { business: settings.siteName || 'Bismillah Spray Center', page }
  const message = template.replace(/\{(business|page)\}/g, (_, key) => values[key])
  // Never include query strings, recovery tokens or customer form data.
  return origin ? `${message}\n${new URL(pathname, origin).href}` : message
}
