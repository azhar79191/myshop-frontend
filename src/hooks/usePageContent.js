import { useSiteSettings } from './useSiteSettings'
import { useLanguage } from '../i18n/Language'
import { pageCopy, pageImage, contentText } from '../utils/siteContent'
export function usePageContent(path) {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  return pageCopy(settings, path, locale)
}
export function usePageImage(key) {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const image = pageImage(settings, key)
  return { src: image.src, alt: contentText(image.alt, locale, settings) }
}
