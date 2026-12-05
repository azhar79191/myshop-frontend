import { useEffect } from 'react'
import { useLocation } from '../../routing/localizedRouter'
import { useLanguage } from '../../i18n/Language'
import { trackJourney, journeyPlacement } from '../../utils/journeyAnalytics'
export default function JourneyTracking() {
  const { pathname } = useLocation()
  const { locale } = useLanguage()
  useEffect(() => {
    const click = (event) => {
      const anchor = event.target?.closest?.('a[href]')
      if (!anchor) return
      const url = new URL(anchor.href, window.location.origin)
      const name = ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)
        ? 'whatsapp_click'
        : url.protocol === 'tel:'
          ? 'phone_click'
          : url.protocol === 'mailto:'
            ? 'email_click'
            : null
      if (name) trackJourney(name, { placement: journeyPlacement(pathname), locale })
    }
    document.addEventListener('click', click)
    return () => document.removeEventListener('click', click)
  }, [pathname, locale])
  return null
}
