import { useEffect, useLayoutEffect } from 'react'
import { applySavedTheme } from '../utils/siteTheme'
import { applySiteFavicon } from '../utils/siteFavicon'

// Own the browser document effects separately from catalog fetching and mutations.
export function useSiteDocument(settings, themeReady) {
  useLayoutEffect(() => {
    if (themeReady) applySavedTheme(settings.theme)
  }, [settings.theme, themeReady])

  useEffect(() => {
    applySiteFavicon(document, settings.siteFavicon)
  }, [settings.siteFavicon])

  useEffect(() => {
    let themeColorMeta = document.querySelector('meta[name="theme-color"]')
    if (!themeColorMeta) {
      themeColorMeta = document.createElement('meta')
      themeColorMeta.name = 'theme-color'
      document.head.appendChild(themeColorMeta)
    }
    themeColorMeta.content = settings.theme.primary
  }, [settings.theme.primary])
}
