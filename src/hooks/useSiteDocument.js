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
    let manifestLink = document.querySelector('link[rel="manifest"]')
    if (!manifestLink) {
      manifestLink = document.createElement('link')
      manifestLink.rel = 'manifest'
      document.head.appendChild(manifestLink)
    }

    const appScope = new URL('/', window.location.href).href
    const manifest = {
      name: settings.siteName,
      short_name: settings.siteName,
      description: settings.tagline,
      theme_color: settings.theme.primary,
      background_color: settings.theme.primary,
      display: 'standalone',
      orientation: 'portrait-primary',
      id: appScope,
      start_url: appScope,
      scope: appScope,
      // App icons are independent assets, never the uploaded website logo.
      icons: [
        { src: new URL('/icon-192.png', appScope).href, sizes: '192x192', purpose: 'any' },
        { src: new URL('/icon-512.png', appScope).href, sizes: '512x512', purpose: 'any' },
        {
          src: new URL('/icon-512-maskable.png', appScope).href,
          sizes: '512x512',
          purpose: 'maskable',
        },
      ],
    }
    const manifestUrl = URL.createObjectURL(
      new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' }),
    )
    manifestLink.href = manifestUrl

    let themeColorMeta = document.querySelector('meta[name="theme-color"]')
    if (!themeColorMeta) {
      themeColorMeta = document.createElement('meta')
      themeColorMeta.name = 'theme-color'
      document.head.appendChild(themeColorMeta)
    }
    themeColorMeta.content = settings.theme.primary

    return () => {
      window.setTimeout(() => URL.revokeObjectURL(manifestUrl), 60_000)
    }
  }, [settings.siteName, settings.tagline, settings.theme.primary])
}
