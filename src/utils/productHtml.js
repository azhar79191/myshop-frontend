import { productTextLanguage } from './productPresentation.js'
import { purchaseTerms } from './purchaseTerms.js'
import { escapeHtml, structuredData, siteOrigin } from './seoMetadata.js'
import { localizedPath } from './localePaths.js'
import { translate } from '../i18n/translate.js'
import { localizedProduct, preferredPackIndex, productInquiry } from './productPresentation.js'
import { responsiveImage } from './responsiveImages.js'

const webUrl = (value) => (/^https?:\/\//i.test(value || '') ? value : '')
export function productHtml(product, locale, base, settings = {}, selection = {}) {
  const origin = siteOrigin(base)
  const view = localizedProduct(product, locale, settings.urduTranslations)
  const t = (value) => translate(value, locale, settings.urduTranslations)
  const e = (value) => escapeHtml(t(value || ''))
  const sizes = Array.isArray(product.sizes) ? product.sizes : []
  const pack =
    sizes.find((pack) => pack.size === selection.pack) || sizes[preferredPackIndex(product)]
  const stock = pack?.stockStatus || product.stockStatus
  const price = Number(pack?.price)
  const rating = Number(product.ratings?.average)
  const reviewCount = Number(product.ratings?.count)
  const ratingSummary =
    rating >= 1 && rating <= 5 && Number.isInteger(reviewCount) && reviewCount > 0
      ? `<p>${rating.toFixed(1)} / 5 · ${reviewCount} ${e('Farmer reviews')}</p>`
      : ''
  const money = (value) =>
    Number(value) > 0
      ? new Intl.NumberFormat(locale === 'ur' ? 'ur-PK' : 'en-PK', {
          style: 'currency',
          currency: 'PKR',
          maximumFractionDigits: 0,
        }).format(Number(value))
      : t('Price on request')
  const path = localizedPath(`/products/${encodeURIComponent(product.slug || product._id)}`, locale)
  const schema = structuredData({
    settings: { ...settings, siteName: settings.siteName || 'Bismillah Spray Center' },
    siteUrl: origin,
    canonical: origin + path,
    title: view.name,
    description: view.description,
    locale,
    product: {
      name: view.name,
      description: view.description,
      brand: product.brand,
      image: webUrl(product.image),
      price: price > 0 ? price : undefined,
      ratings: product.ratings,
      availability:
        stock === 'Out of Stock'
          ? 'https://schema.org/OutOfStock'
          : stock === 'In Stock' || stock === 'Low Stock'
            ? 'https://schema.org/InStock'
            : undefined,
    },
  })
  const image = webUrl(product.image)
  const phone = String(settings.contact?.whatsapp || '').replace(/\D/g, '')
  const specs = [
    ['Brand', product.brand],
    ['Category', product.category],
    ['Active ingredient', product.activeIngredient],
    ['Formulation', product.formulation],
    ['Crops', product.crops?.join(', ')],
    ['Target problems', product.targetProblems?.join(', ')],
    ['Availability', stock],
  ].filter(([, value]) => value)
  const rendition = responsiveImage(image, '(min-width: 1024px) 50vw, 100vw')
  const imageMarkup = image
    ? `<img src="${escapeHtml(rendition.src)}"${rendition.srcSet ? ` srcset="${escapeHtml(rendition.srcSet)}" sizes="${escapeHtml(rendition.sizes)}"` : ''} alt="${e(view.name)}" width="640" height="640" fetchpriority="high" style="width:min(100%,32rem);height:auto;object-fit:contain">`
    : ''
  const buying =
    '<section><h2>' +
    (locale === 'ur' ? 'خریداری سے پہلے کیا معلوم کروں؟' : 'What should I confirm before buying?') +
    '</h2><ul>' +
    purchaseTerms(settings, locale)
      .map((row) => '<li>' + escapeHtml(row) + '</li>')
      .join('') +
    '</ul><p><a href="' +
    localizedPath('/shipping-policy', locale) +
    '">' +
    (locale === 'ur' ? 'ترسیل اور وصولی' : 'Delivery and collection') +
    '</a> · <a href="' +
    localizedPath('/returns-policy', locale) +
    '">' +
    (locale === 'ur' ? 'واپسی اور رقم کی واپسی' : 'Returns and refunds') +
    '</a></p></section>'
  const content = `<main class="container-premium" style="padding-block:3rem;max-width:72rem"><nav aria-label="${e('Breadcrumb')}"><a href="${localizedPath('/', locale)}">${e('Home')}</a> · <a href="${localizedPath('/products', locale)}">${e('Back to products')}</a> · <a href="${localizedPath(path, locale === 'ur' ? 'en' : 'ur')}">${locale === 'ur' ? 'English' : 'اردو'}</a></nav><article><h1 lang="${productTextLanguage(view.name)}" style="font-size:2rem;margin-block:1rem">${e(view.name)}</h1>${imageMarkup}<p lang="${productTextLanguage(view.description)}" style="white-space:pre-line;margin-block:1.5rem">${e(view.description)}</p><table><caption>${e(view.name)}</caption><tbody>${specs.map(([label, value]) => `<tr><th scope="row">${e(label)}</th><td>${e(value)}</td></tr>`).join('')}</tbody></table><h2>${e('Pack sizes')}</h2><ul>${sizes.map((size) => `<li>${e(size.size)} — ${escapeHtml(money(size.price))}${size.stockStatus || product.stockStatus ? ` · ${e(size.stockStatus || product.stockStatus)}` : ''}</li>`).join('')}</ul>${view.usage ? `<h2>${e('How to use')}</h2><p style="white-space:pre-line">${e(view.usage)}</p><p>${e('Follow the product label and the guidance supplied with your pack.')}</p>` : ''}${webUrl(product.labelUrl) ? `<p><a href="${escapeHtml(product.labelUrl)}" rel="noopener noreferrer">${e('View manufacturer label')}</a></p>` : ''}<p style="margin-block:1.5rem">${e('For availability and bulk pricing, speak with our team.')}</p>${phone ? `<a href="https://wa.me/${phone}?text=${encodeURIComponent(productInquiry({ product, pack, quantity: selection.quantity, locale, base: origin }))}">${e('Inquire on WhatsApp')}</a> · ` : ''}<a href="${localizedPath('/contact', locale)}">${e('Contact')}</a>${buying}</article></main>`
  return {
    title: view.name,
    description: view.description,
    image,
    schema,
    content: content.replace('</h1>', '</h1>' + ratingSummary),
    noIndex: false,
    settings,
  }
}
