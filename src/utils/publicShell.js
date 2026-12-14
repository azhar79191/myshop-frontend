import { escapeHtml } from './seoMetadata.js'
import { localizedPath } from './localePaths.js'
import { contentText } from './siteContent.js'

export function publicShell(content, settings = {}, locale = 'en') {
  const e = escapeHtml
  const name = settings.siteName || 'Bismillah Spray Center'
  const logo = /^https:\/\//i.test(settings.siteLogo || '') ? settings.siteLogo : '/favicon.svg'
  const labels =
    locale === 'ur'
      ? [
          'ہوم',
          'ہمارے بارے میں',
          'مصنوعات',
          'خدمات',
          'برانڈز',
          'بلاگ',
          'تصاویر اور ویڈیوز',
          'عام سوالات',
          'رابطہ',
          'رازداری',
          'شرائط',
          'ترسیل',
          'واپسی',
        ]
      : [
          'Home',
          'About',
          'Products',
          'Services',
          'Brands',
          'Blog',
          'Photos and videos',
          'FAQ',
          'Contact',
          'Privacy Policy',
          'Terms and Conditions',
          'Delivery and collection',
          'Returns and refunds',
        ]
  const paths = [
    '/',
    '/about',
    '/products',
    '/services',
    '/brands',
    '/blog',
    '/media',
    '/faq',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
    '/shipping-policy',
    '/returns-policy',
  ]
  const links = paths.map(
    (path, i) => `<a href="${localizedPath(path, locale)}">${e(labels[i])}</a>`,
  )
  const trust = settings.trust || {}
  const phone = settings.contact?.phone || ''
  const google = /^https:\/\//.test(trust.googleBusinessProfile || '')
    ? `<a rel="me noopener noreferrer" href="${e(trust.googleBusinessProfile)}">${locale === 'ur' ? 'گوگل پر دیکھیں' : 'Find us on Google'}</a>`
    : ''
  const socials = Object.entries(settings.social || {})
    .filter(([, url]) => /^https:\/\//.test(url || ''))
    .map(([label, url]) => `<a rel="me noopener noreferrer" href="${e(url)}">${e(label)}</a>`)
    .join(' ')
  const legal = [trust.legalName, trust.registrationNumber, trust.taxId]
    .filter(Boolean)
    .map(e)
    .join(' · ')
  const year = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Karachi' }).format(
    new Date(),
  )
  return (
    `<a class="public-skip" href="#main-content">${locale === 'ur' ? 'اصل مواد پر جائیں' : 'Skip to content'}</a><header class="public-shell public-shell-header"><a class="public-shell-brand" href="${localizedPath('/', locale)}"><img src="${e(logo)}" alt="" width="48" height="48" loading="eager" decoding="async">${e(name)}</a><nav class="public-shell-nav" aria-label="${locale === 'ur' ? 'مرکزی صفحات' : 'Main navigation'}">${links.slice(0, 7).join(' ')}</nav></header>` +
    content.replace(/<main\b([^>]*)>/i, '<main id="main-content" tabindex="-1"$1>') +
    `<footer class="public-shell public-shell-footer"><p>${e(name)} · ${e(settings.contact?.address || '')}</p>${trust.serviceArea ? `<p>${e(contentText(trust.serviceArea, locale, settings))}</p>` : ''}${phone ? `<p><a href="tel:${e(phone.replace(/[^+\d]/g, ''))}">${e(phone)}</a></p>` : ''}${legal ? `<p>${legal}</p>` : ''}<nav class="public-shell-nav" aria-label="${locale === 'ur' ? 'دیگر صفحات' : 'Footer navigation'}">${links.join(' ')} ${google} ${socials}</nav><p>© ${year} ${e(name)}</p></footer>`
  )
}
