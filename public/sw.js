const legacyPwaCacheNames = new Set([
  'api-cache',
  'used-fonts-v1',
  'google-fonts',
  'gstatic-fonts',
  'unsplash-images',
  'cloudinary-images',
  'google-fonts-cache',
  'gstatic-fonts-cache',
  'unsplash-images-cache',
])

const isLegacyPwaCache = (name, scope) =>
  name === `workbox-precache-v2-${scope}` ||
  name === `workbox-runtime-${scope}` ||
  legacyPwaCacheNames.has(name)

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cacheNames = await caches.keys()
        await Promise.all(
          cacheNames
            .filter((name) => isLegacyPwaCache(name, self.registration.scope))
            .map((name) => caches.delete(name)),
        )
      } catch (error) {
        console.error('Failed to clear legacy PWA caches:', error)
      }

      try {
        await self.clients.claim()
        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
        for (const client of clients) client.postMessage({ type: 'PWA_REMOVED' })
      } catch (error) {
        console.error('Failed to notify clients about PWA removal:', error)
      }

      try {
        await self.registration.unregister()
      } catch (error) {
        console.error('Failed to unregister retirement service worker:', error)
      }
    })(),
  )
})
