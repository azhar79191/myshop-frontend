import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { trackJourney, journeyPlacement, flushJourneyEvents } from '../../utils/journeyAnalytics'

// Only public page paths and bounded event counts are sent. Search text and
// customer contact details never enter the custom analytics payloads.
export default function GoogleAnalytics() {
  const { pathname } = useLocation()
  const lastPage = useRef('')
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID
  useEffect(() => {
    if (!/^G-[A-Z0-9]+$/.test(measurementId || '')) return
    const privatePage = /^\/admin(?:\/|$)/.test(pathname)
    window[`ga-disable-${measurementId}`] = privatePage
    if (privatePage) {
      lastPage.current = ''
      return
    }
    const pageLocation = window.location.origin + pathname
    if (!window.gtag) {
      window.dataLayer = window.dataLayer || []
      window.gtag = function () {
        window.dataLayer.push(arguments)
      }
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
      document.head.appendChild(script)
      window.gtag('js', new Date())
      window.gtag('config', measurementId, {
        send_page_view: false,
        page_location: pageLocation,
        page_referrer: '',
        allow_google_signals: false,
      })
    }
    if (lastPage.current !== pathname) {
      lastPage.current = pathname
      window.gtag('event', 'page_view', {
        page_path: pathname,
        page_location: pageLocation,
        page_referrer: '',
        page_title: `Bismillah Spray Center | ${journeyPlacement(pathname)}`,
      })
    }
    flushJourneyEvents()
  }, [pathname, measurementId])
  return null
}
export const trackEvent = trackJourney
export const trackPhoneClick = () => trackJourney('phone_click')
export const trackWhatsAppClick = () => trackJourney('whatsapp_click')
export const trackEmailClick = () => trackJourney('email_click')
export const trackBlogArticleView = (slug) => trackJourney('blog_article_view', { placement: 'blog_article' })
export const trackBlogWhatsAppClick = () => trackJourney('blog_whatsapp_click', { placement: 'blog_article' })
export const trackProductEnquiryClick = () => trackJourney('product_enquiry_click')
export const trackSearchQuery = (term, count) =>
  trackJourney('product_search', { search_length: term.length, result_count: count })
export const trackFormSubmission = (form) => {
  if (form === 'quote') trackJourney('quote_submit')
}
