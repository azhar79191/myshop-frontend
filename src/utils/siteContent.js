import { publicPages } from './seoMetadata.js'
import { statistic, statisticIds } from './businessStatistics.js'
import defaults from '../data/siteContentDefaults.js'
import { translate } from '../i18n/translate.js'
import { mergeSettings } from './mergeSettings.js'
export const contentSettings = (settings) => mergeSettings(defaults, settings)
export const contentText = (value, locale = 'en', settings = {}) => {
  const text = typeof value === 'string' ? value : (locale === 'ur' && value?.ur) || value?.en || ''
  return translate(text, locale, settings.urduTranslations).replaceAll(
    '{{businessName}}',
    translate(settings.siteName || 'Bismillah Spray Center', locale, settings.urduTranslations),
  )
}
export function pageCopy(settings, path, locale = 'en') {
  const content = contentSettings(settings).pageContent[path] || {}
  return {
    heading:
      path === '/' && settings.homeContent?.headline
        ? contentText(settings.homeContent.headline, locale, settings)
        : contentText(content.heading, locale, settings),
    intro:
      path === '/about'
        ? contentText(contentSettings(settings).aboutContent.introduction, locale, settings)
        : path === '/' && settings.homeContent?.subheading
          ? contentText(settings.homeContent.subheading, locale, settings)
          : contentText(content.intro, locale, settings),
  }
}
export const pageImage = (settings, key) =>
  contentSettings(settings).pageImages[key] || { src: '', alt: { en: '', ur: '' } }
export const imageBackground = (src) => (src ? `url(${JSON.stringify(src)})` : 'none')
export function pageMetadata(settings, path, locale = 'en') {
  const content = contentSettings(settings)
  const custom = content.seoPages[path] || {}
  const copy = pageCopy(settings, path, locale)
  // Use keyword-rich titles from publicPages as the default (admin can override via seoPages)
  const pageDefault = publicPages[path]
  const defaultTitle =
    locale === 'ur' && pageDefault?.titleUr
      ? pageDefault.titleUr
      : pageDefault?.title || copy.heading
  const defaultDescription =
    locale === 'ur' && pageDefault?.descriptionUr
      ? pageDefault.descriptionUr
      : pageDefault?.description || copy.intro
  return {
    title: contentText(custom.title, locale, settings) || defaultTitle,
    description: contentText(custom.description, locale, settings) || defaultDescription,
    image: custom.image || '',
  }
}
export function siteStat(settings, index) {
  return statistic(settings, statisticIds[index])?.number ?? ''
}
