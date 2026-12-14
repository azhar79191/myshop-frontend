import { publicShell } from './publicShell.js'
import {
  escapeHtml,
  jsonLd,
  siteOrigin,
  publicPages,
  canonicalUrl,
  seoTitle,
  languageAlternates,
  metadataDescription,
} from './seoMetadata.js'
import { localizedPath, pathLocale, unlocalizedPath } from './localePaths.js'
import { translate } from '../i18n/translate.js'
import { heroImageProps } from './responsiveImages.js'
import { faviconUrl } from './siteFavicon.js'

export function routeHtml(template, path, base, override) {
  const origin = siteOrigin(base)
  const locale = override?.locale || pathLocale(path) || 'en'
  const plain = unlocalizedPath(path)
  const t = (value) => translate(value, locale, override?.settings?.urduTranslations)
  const page = override ||
    publicPages[plain] || {
      title: 'Bismillah Spray Center',
      description:
        'Contact our team about agricultural products and crop-care services in Minchinabad.',
    }
  const excluded = override?.noIndex ?? !publicPages[plain]
  const sectionPath = plain.startsWith('/blog/')
    ? '/blog'
    : plain.startsWith('/services/')
      ? '/services'
      : plain.startsWith('/products/')
        ? '/products'
        : plain
  const fallbackPage = publicPages[plain] || publicPages[sectionPath] || publicPages['/products']
  const title = seoTitle(t(page.title), t(override?.settings?.siteName || 'Bismillah Spray Center'))
  const description = metadataDescription(t(page.description), t(fallbackPage.description))
  const canonical = override?.canonical || canonicalUrl(origin, path)
  const image = /^https?:\/\//.test(page.image || '') ? page.image : origin + '/og-image.png'
  const openGraphType = override?.ogType === 'article' ? 'article' : 'website'
  const hero =
    plain === '/' &&
    override?.settings?.homepageSections?.find((section) => section.enabled)?.id === 'hero'
      ? heroImageProps(override.settings.heroImage)
      : null
  const preload = hero
    ? '<link rel="preload" as="image" fetchpriority="high" href="' +
      escapeHtml(hero.src) +
      '"' +
      (hero.srcSet
        ? ' imagesrcset="' +
          escapeHtml(hero.srcSet) +
          '" imagesizes="' +
          escapeHtml(hero.sizes) +
          '"'
        : '') +
      '>\n'
    : ''
  const alternates = excluded
    ? ''
    : languageAlternates(origin, path, override?.search || '')
        .map(
          ({ language, href }) =>
            '<link data-rh="true" rel="alternate" hreflang="' +
            language +
            '" href="' +
            escapeHtml(href) +
            '">',
        )
        .join('\n')
  const head =
    preload +
    alternates +
    '<title>' +
    escapeHtml(title) +
    '</title>\n' +
    '<meta data-rh="true" name="description" content="' +
    escapeHtml(description) +
    '">\n' +
    '<meta data-rh="true" name="keywords" content="' +
    escapeHtml(
      plain === '/'
        ? 'pesticide shop Minchinabad, fertilizer dealer Minchinabad, spray center Minchinabad, agricultural store Bahawalnagar, seed shop Minchinabad, crop protection Punjab Pakistan'
        : sectionPath === '/products'
          ? 'pesticides Pakistan, fertilizers Pakistan, herbicides, fungicides, agricultural seeds, crop protection products'
          : sectionPath === '/blog'
            ? 'wheat farming Pakistan, fertilizer guide, pest control crops, agriculture knowledge hub Pakistan'
            : sectionPath === '/contact'
              ? 'contact Bismillah Spray Center, pesticide shop Minchinabad phone, agricultural store Bahawalnagar'
              : sectionPath === '/services'
                ? 'agricultural services Minchinabad, crop consultation, soil testing, spraying services'
                : 'Bismillah Spray Center, agricultural products Minchinabad, pesticides fertilizers seeds Pakistan',
    ) +
    '">\n' +
    '<meta data-rh="true" name="robots" content="' +
    (excluded ? 'noindex, follow' : 'index, follow, max-image-preview:large') +
    '">\n' +
    '<link data-rh="true" rel="canonical" href="' +
    escapeHtml(canonical) +
    '">\n' +
    (excluded
      ? ''
      : '<meta data-rh="true" name="geo.region" content="PK-PB">\n' +
        '<meta data-rh="true" name="geo.placename" content="Minchinabad, Bahawalnagar, Punjab, Pakistan">\n' +
        '<meta data-rh="true" name="geo.position" content="30.225935;73.515619">\n' +
        '<meta data-rh="true" name="ICBM" content="30.225935, 73.515619">\n') +
    '\n' +
    '<meta data-rh="true" property="og:type" content="' +
    openGraphType +
    '">\n' +
    '<meta data-rh="true" property="og:locale" content="' +
    (locale === 'ur' ? 'ur_PK' : 'en_PK') +
    '">\n' +
    '<meta data-rh="true" property="og:site_name" content="' +
    escapeHtml(override?.settings?.siteName || 'Bismillah Spray Center') +
    '">\n' +
    '<meta data-rh="true" property="og:image:alt" content="' +
    escapeHtml(t(page.title)) +
    '">\n' +
    (image === origin + '/og-image.png'
      ? '<meta data-rh="true" property="og:image:width" content="1200"><meta data-rh="true" property="og:image:height" content="630"><meta data-rh="true" property="og:image:type" content="image/png">\n'
      : '') +
    ['title', 'description', 'url', 'image']
      .map(
        (key, i) =>
          '<meta data-rh="true" property="og:' +
          key +
          '" content="' +
          escapeHtml([title, description, canonical, image][i]) +
          '">',
      )
      .join('\n') +
    '\n' +
    (openGraphType === 'article' && override?.articlePublishedTime
      ? '<meta data-rh="true" property="article:published_time" content="' +
        escapeHtml(override.articlePublishedTime) +
        '">\n'
      : '') +
    '<meta data-rh="true" name="twitter:card" content="summary_large_image">\n' +
    ['title', 'description', 'image']
      .map(
        (key, i) =>
          '<meta data-rh="true" name="twitter:' +
          key +
          '" content="' +
          escapeHtml([title, description, image][i]) +
          '">',
      )
      .join('\n') +
    '\n' +
    (excluded
      ? ''
      : '<script data-rh="true" type="application/ld+json">' +
        jsonLd(
          page.schema || {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            url: canonical,
            name: t(page.title),
            description,
            inLanguage: locale === 'ur' ? 'ur-PK' : 'en-PK',
          },
        ) +
        '</script>')
  const content =
    page.content ||
    '<main style="max-width:72rem;margin:6rem auto;padding:2rem;font-family:system-ui,sans-serif"><h1>' +
      escapeHtml(t(page.title)) +
      '</h1><p>' +
      escapeHtml(description) +
      '</p><nav aria-label="' +
      escapeHtml(t('Website pages')) +
      '">' +
      ['/products', '/services', '/contact']
        .map(
          (url, i) =>
            '<a href="' +
            localizedPath(url, locale) +
            '">' +
            escapeHtml(t(['Products', 'Services', 'Contact'][i])) +
            '</a>',
        )
        .join(' · ') +
      '</nav></main>'
  return template
    .replace(
      /<html\b[^>]*>/i,
      '<html lang="' + locale + '" dir="' + (locale === 'ur' ? 'rtl' : 'ltr') + '">',
    )
    .replace(
      /<link\b[^>]*\brel="icon"[^>]*>/i,
      '<link rel="icon" href="' + escapeHtml(faviconUrl(override?.settings?.siteFavicon)) + '">',
    )
    .replace(
      /<!-- seo-head -->[\s\S]*?<!-- \/seo-head -->/,
      '<!-- seo-head -->' + head + '<!-- /seo-head -->',
    )
    .replace(
      /<!-- page-content -->[\s\S]*?<!-- \/page-content -->/,
      '<!-- page-content --><div data-server-page="' +
        escapeHtml(path) +
        '">' +
        publicShell(content, override?.settings, locale) +
        '</div><!-- /page-content -->',
    )
}
