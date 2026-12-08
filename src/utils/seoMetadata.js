import { additionalPages } from '../data/searchReadiness.js'
import { localizedPath, pathLocale, unlocalizedPath } from './localePaths.js'
export const DEFAULT_SITE_URL = 'https://bismillahspraycenter.vercel.app'
export const publicPages = {
  ...additionalPages,
  '/': {
    title: 'Agricultural Products in Minchinabad',
    description:
      'Browse agricultural products, fertilizers and seeds at Bismillah Spray Center, Minchinabad. Contact our team for current prices, availability and crop-care support.',
  },
  '/about': {
    title: 'About Bismillah Spray Center',
    description:
      'Learn about Bismillah Spray Center and its agricultural products and crop-care support for farmers in Minchinabad and Bahawalnagar.',
  },
  '/products': {
    title: 'Agricultural Products',
    description:
      'Explore pesticides, fertilizers and seeds. Compare pack sizes and request current prices and availability from Bismillah Spray Center.',
  },
  '/services': {
    title: 'Agricultural Services',
    description:
      'Ask about crop consultation, spraying, soil testing and equipment support at Bismillah Spray Center in Minchinabad.',
  },
  '/brands': {
    title: 'Agricultural Brands',
    description:
      'Browse the agricultural brands available at Bismillah Spray Center and explore their products.',
  },
  '/media': {
    title: 'Shop and Field Photos & Videos',
    description:
      'See photos and videos from Bismillah Spray Center, its products, shop and agricultural field work.',
  },
  '/faq': {
    title: 'Frequently Asked Questions',
    description:
      'Find answers to common questions about agricultural products, pesticides, fertilizers, seeds, ordering, delivery, product usage, safety guidelines at Bismillah Spray Center Minchinabad. Expert farming advice.',
  },
  '/contact': {
    title: 'Contact Bismillah Spray Center',
    description:
      'Contact Bismillah Spray Center in Minchinabad for product enquiries, current prices, business hours, directions and service requests.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy',
    description:
      'Read how Bismillah Spray Center collects, uses and protects information provided through this website.',
  },
  '/terms-and-conditions': {
    title: 'Terms and Conditions',
    description:
      'Read the terms for using the Bismillah Spray Center website and requesting products and services.',
  },
}

export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  )
export const jsonLd = (value) => JSON.stringify(value).replace(/</g, '\\u003c')
export function metadataDescription(value, fallback = '') {
  let text = String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length < 70 && fallback && text !== String(fallback).trim())
    text = [text.replace(/[.!؟。]+$/, ''), String(fallback).trim()].filter(Boolean).join('. ')
  if (text.length <= 160) return text
  const prefix = text.slice(0, 157)
  const boundary = prefix.lastIndexOf(' ')
  return prefix.slice(0, boundary > 100 ? boundary : 157).trimEnd() + '…'
}
export const seoTitle = (title, siteName) =>
  !title || title.toLocaleLowerCase().includes(siteName.toLocaleLowerCase())
    ? title || siteName
    : `${title} | ${siteName}`
export function siteOrigin(value = DEFAULT_SITE_URL) {
  try {
    const url = new URL(value)
    if (
      url.hostname === 'localhost' ||
      url.hostname === '[::1]' ||
      /^127\./.test(url.hostname) ||
      (url.hostname.endsWith('.vercel.app') && url.hostname.includes('-git-'))
    )
      return DEFAULT_SITE_URL
    return ['https:', 'http:'].includes(url.protocol) ? url.origin : DEFAULT_SITE_URL
  } catch {
    return DEFAULT_SITE_URL
  }
}
export function canonicalUrl(base, pathname = '/', search = '') {
  const url = new URL(siteOrigin(base))
  url.pathname = pathname.startsWith('/') ? pathname : `/${pathname}`
  url.pathname = localizedPath(url.pathname)
  url.pathname = url.pathname.replace(/\/+$/, '') || '/'
  const params = new URLSearchParams(search)
  const page = params.get('page')
  if (
    unlocalizedPath(url.pathname) === '/products' &&
    /^\d+$/.test(page || '') &&
    Number(page) > 1 &&
    !['search', 'brand', 'crop'].some((key) => params.has(key))
  )
    url.searchParams.set('page', String(Number(page)))
  const category = params.get('category')?.trim()
  if (
    unlocalizedPath(url.pathname) === '/products' &&
    category &&
    category.length <= 100 &&
    !['search', 'brand', 'crop'].some((key) => params.has(key))
  )
    url.searchParams.set('category', category)
  return url.href
}

export function contentModified(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) return undefined
  const time = new Date(value)
  return Number.isFinite(time.getTime()) && time.getTime() <= Date.now()
    ? time.toISOString()
    : undefined
}

export function languageAlternates(base, pathname, search = '') {
  return ['en', 'ur', 'x-default'].map((language) => ({
    language: language === 'en' ? 'en-PK' : language === 'ur' ? 'ur-PK' : language,
    href: canonicalUrl(base, localizedPath(pathname, language === 'ur' ? 'ur' : 'en'), search),
  }))
}

const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
function clock(value) {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match || +match[1] < 1 || +match[1] > 12 || +match[2] > 59) return null
  return `${String((+match[1] % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0)).padStart(2, '0')}:${match[2]}`
}
export function openingHours(rows = []) {
  return rows.flatMap((row) => {
    const days = String(row.day || '').split(/\s*[-–—]\s*/)
    const start = week.indexOf(days[0]),
      end = week.indexOf(days[1] || days[0])
    const times = String(row.hours || '').split(/\s*[-–—]\s*/)
    const opens = clock(times[0] || ''),
      closes = clock(times[1] || '')
    if (start < 0 || end < start || !opens || !closes) return []
    return [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: week.slice(start, end + 1),
        opens,
        closes,
      },
    ]
  })
}

export function structuredData({
  settings,
  siteUrl,
  canonical,
  title,
  description,
  locale = 'en',
  product,
  faqSchema,
  article,
}) {
  const businessId = `${siteUrl}/#business`
  const contact = settings.contact || {}
  const trust = settings.trust || {}
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: settings.siteName,
      inLanguage: ['en-PK', 'ur-PK'],
    },
    {
      '@type': 'Store',
      '@id': businessId,
      name: settings.siteName,
      url: `${siteUrl}/`,
      description:
        settings.tagline ||
        'Agricultural products and crop-care support in Minchinabad, Punjab, Pakistan.',
      legalName: trust.legalName || undefined,
      identifier: trust.registrationNumber || undefined,
      taxID: trust.taxId || undefined,
      areaServed: trust.serviceArea || undefined,
      telephone: contact.phone,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        url: `${siteUrl}/contact`,
        telephone: contact.phone,
        availableLanguage: ['English', 'Urdu'],
      },
      address: { '@type': 'PostalAddress', streetAddress: contact.address, addressCountry: 'PK' },
      geo:
        Number.isFinite(contact.latitude) && Number.isFinite(contact.longitude)
          ? { '@type': 'GeoCoordinates', latitude: contact.latitude, longitude: contact.longitude }
          : undefined,
      logo: settings.siteLogo || `${siteUrl}/icon-512.png`,
      hasMap: contact.googleMaps,
      sameAs: [
        ...new Set(
          [...Object.values(settings.social || {}), trust.googleBusinessProfile].filter((value) =>
            /^https:\/\//.test(value || ''),
          ),
        ),
      ],
      openingHoursSpecification: openingHours(settings.businessHours),
    },
    {
      '@type': 'WebPage',
      '@id': `${canonical}#page`,
      url: canonical,
      name: title,
      description,
      inLanguage: locale === 'ur' ? 'ur-PK' : 'en-PK',
      isPartOf: { '@id': `${siteUrl}/#website` },
      breadcrumb: { '@id': `${canonical}#breadcrumb` },
      dateModified: contentModified(
        settings.pageUpdatedAt?.[unlocalizedPath(new URL(canonical).pathname)],
      ),
      about: { '@id': businessId },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: locale === 'ur' ? 'ہوم' : 'Home',
          item: siteUrl + localizedPath('/', pathLocale(new URL(canonical).pathname) || locale),
        },
        ...(product
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: locale === 'ur' ? 'مصنوعات' : 'Products',
                item: siteUrl + localizedPath('/products', locale),
              },
            ]
          : []),
        ...(unlocalizedPath(new URL(canonical).pathname) === '/'
          ? []
          : [{ '@type': 'ListItem', position: product ? 3 : 2, name: title, item: canonical }]),
      ],
    },
  ]
  const price = Number(product?.price)
  const hasOffer = Number.isFinite(price) && price > 0
  const ratingValue = Number(product?.ratings?.average)
  const reviewCount = Number(product?.ratings?.count)
  const hasRating =
    ratingValue >= 1 && ratingValue <= 5 && Number.isInteger(reviewCount) && reviewCount > 0
  const reviews = (product?.reviews || [])
    .filter(
      ({ name, message, rating }) =>
        name?.trim() && message?.trim() && Number(rating) >= 1 && Number(rating) <= 5,
    )
    .map(({ name, message, rating }) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name },
      reviewBody: message,
      reviewRating: { '@type': 'Rating', ratingValue: Number(rating) },
    }))
  if (product && (hasOffer || hasRating || reviews.length))
    graph.push({
      '@type': 'Product',
      name: product.name,
      description: product.description || description,
      image: product.image || undefined,
      brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
      aggregateRating: hasRating
        ? { '@type': 'AggregateRating', ratingValue: Number(ratingValue.toFixed(1)), reviewCount }
        : undefined,
      review: reviews.length ? reviews : undefined,
      ...(hasOffer
        ? {
            offers: {
              '@type': 'Offer',
              url: canonical,
              priceCurrency: product.currency || 'PKR',
              price,
              availability: product.availability,
              seller: { '@id': businessId },
              hasMerchantReturnPolicy:
                trust.returnsEnabled && Number.isInteger(trust.returnDays) && trust.returnDays > 0
                  ? {
                      '@type': 'MerchantReturnPolicy',
                      applicableCountry: 'PK',
                      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                      merchantReturnDays: trust.returnDays,
                      returnMethod: `https://schema.org/${trust.returnMethod}`,
                      returnFees: `https://schema.org/${trust.returnFees}`,
                      merchantReturnLink: `${siteUrl}${localizedPath('/returns-policy', locale)}`,
                    }
                  : undefined,
              shippingDetails:
                trust.shippingEnabled && Number.isFinite(trust.shippingRate)
                  ? {
                      '@type': 'OfferShippingDetails',
                      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PK' },
                      shippingRate: {
                        '@type': 'MonetaryAmount',
                        value: trust.shippingRate,
                        currency: 'PKR',
                      },
                      deliveryTime: {
                        '@type': 'ShippingDeliveryTime',
                        handlingTime: {
                          '@type': 'QuantitativeValue',
                          minValue: trust.handlingMin,
                          maxValue: trust.handlingMax,
                          unitCode: 'DAY',
                        },
                        transitTime: {
                          '@type': 'QuantitativeValue',
                          minValue: trust.transitMin,
                          maxValue: trust.transitMax,
                          unitCode: 'DAY',
                        },
                      },
                    }
                  : undefined,
            },
          }
        : {}),
    })
  if (faqSchema?.length)
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqSchema.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    })
  if (article)
    graph.push({
      '@type': 'Article',
      headline: title,
      description,
      datePublished: article.publishedTime,
      dateModified: article.modifiedTime,
      author: { '@type': 'Person', name: article.author },
    })
  return { '@context': 'https://schema.org', '@graph': graph }
}
