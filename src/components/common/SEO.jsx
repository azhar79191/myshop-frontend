import { pageGuidance } from '../../utils/pageGuidance'
import { catalogLanding } from '../../utils/catalogSeo'
import { pageMetadata } from '../../utils/siteContent'
import { Helmet } from 'react-helmet-async'
import { useLanguage } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import {
  canonicalUrl,
  siteOrigin,
  structuredData,
  jsonLd,
  publicPages,
  seoTitle,
  languageAlternates,
  metadataDescription,
} from '../../utils/seoMetadata'
import { unlocalizedPath } from '../../utils/localePaths'

const SEO = ({
  title,
  description,
  keywords = '',
  ogImage = '',
  imageAlt = 'Bismillah Spray Center agricultural products and crop-care services',
  ogType = 'website',
  canonical = '',
  noIndex = false,
  article = null,
  product = null,
  faqSchema = null,
}) => {
  const { locale, t } = useLanguage()
  const settings = useSiteSettings()
  const siteName = settings.siteName || 'Bismillah Spray Center'
  const siteUrl = siteOrigin(import.meta.env.VITE_SITE_URL)
  const path = typeof window === 'undefined' ? '/' : window.location.pathname
  const search = typeof window === 'undefined' ? '' : window.location.search
  const finalCanonical = canonical || canonicalUrl(siteUrl, path, search)
  const configured =
    typeof window !== 'undefined' && !product && !noIndex && publicPages[unlocalizedPath(path)]
      ? pageMetadata(settings, unlocalizedPath(path), locale)
      : null
  const landing =
    unlocalizedPath(path) === '/products' ? catalogLanding(search, settings, locale) : null
  title = landing?.title || configured?.title || title
  description = landing?.description || configured?.description || description
  ogImage = configured?.image || ogImage
  const fullTitle = seoTitle(t(title || ''), t(siteName))
  const finalDescription = metadataDescription(
    t(
      description ||
        publicPages[unlocalizedPath(path)]?.description ||
        publicPages['/'].description,
    ),
    t(publicPages[unlocalizedPath(path)]?.description || publicPages['/products'].description),
  )
  const image = ogImage || siteUrl + '/og-image.png'
  const privatePage = /^\/(admin|quote)(\/|$)/.test(unlocalizedPath(path))
  const excluded =
    noIndex || privatePage || Boolean(new URLSearchParams(search).get('search')?.trim())
  const schema = structuredData({
    settings: { ...settings, siteName },
    siteUrl,
    canonical: finalCanonical,
    title: t(title || siteName),
    description: finalDescription,
    locale,
    product,
    faqSchema:
      faqSchema ||
      pageGuidance(settings, unlocalizedPath(path), locale)
        .filter((row) => /[?؟]$/.test(row.heading))
        .map((row) => ({ question: row.heading, answer: row.body })),
    article,
  })
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={finalDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta
        name="robots"
        content={excluded ? 'noindex, follow' : 'index, follow, max-image-preview:large'}
      />
      <link rel="canonical" href={finalCanonical} />
      {!excluded &&
        languageAlternates(siteUrl, path, search).map(({ language, href }) => (
          <link key={language} rel="alternate" hrefLang={language} href={href} />
        ))}
      <meta name="language" content={locale === 'ur' ? 'Urdu' : 'English'} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={finalCanonical} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:image" content={image} />
      {image === siteUrl + '/og-image.png' && (
        <>
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
          <meta property="og:image:type" content="image/png" />
        </>
      )}
      <meta property="og:image:alt" content={t(imageAlt)} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content={locale === 'ur' ? 'ur_PK' : 'en_PK'} />
      <meta property="og:locale:alternate" content={locale === 'ur' ? 'en_PK' : 'ur_PK'} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={t(imageAlt)} />
      {!excluded && <script type="application/ld+json">{jsonLd(schema)}</script>}
    </Helmet>
  )
}
export default SEO
