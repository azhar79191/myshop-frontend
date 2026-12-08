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

const isLegacyPwaCache = (name, rootScope) =>
  name === `workbox-precache-v2-${rootScope}` ||
  name === `workbox-runtime-${rootScope}` ||
  legacyPwaCacheNames.has(name)

const migrationKey = 'bsc:legacy-pwa-removal-v1'

const removeLegacyPwaData = async () => {
  let completed = true
  const rootScope = new URL('/', window.location.href).href
  const serviceWorkers = navigator.serviceWorker
  if (serviceWorkers) {
    try {
      const registrations = await serviceWorkers.getRegistrations()
      const legacyRegistrations = registrations.filter((registration) => {
        const worker = registration.active || registration.waiting || registration.installing
        if (!worker) return false
        const scriptUrl = new URL(worker.scriptURL, rootScope)
        return (
          registration.scope === rootScope &&
          scriptUrl.origin === window.location.origin &&
          scriptUrl.pathname === '/sw.js'
        )
      })
      await Promise.all(legacyRegistrations.map((registration) => registration.unregister()))
    } catch (error) {
      completed = false
      console.error('Failed to unregister legacy service worker:', error)
    }
  }

  if ('caches' in window) {
    try {
      const cacheNames = await caches.keys()
      await Promise.all(
        cacheNames
          .filter((name) => isLegacyPwaCache(name, rootScope))
          .map((name) => caches.delete(name)),
      )
    } catch (error) {
      completed = false
      console.error('Failed to clear legacy PWA caches:', error)
    }
  }

  if (completed) {
    try {
      window.localStorage.setItem(migrationKey, 'complete')
    } catch (error) {
      console.error('Failed to record legacy PWA cleanup:', error)
    }
  }
}

if (navigator.serviceWorker) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'PWA_REMOVED') window.location.reload()
  })
}

try {
  if (window.localStorage.getItem(migrationKey) !== 'complete') {
    removeLegacyPwaData().catch((error) => {
      console.error('Failed to remove legacy PWA data:', error)
    })
  }
} catch (error) {
  console.error('Failed to check legacy PWA cleanup status:', error)
  removeLegacyPwaData().catch((cleanupError) => {
    console.error('Failed to remove legacy PWA data:', cleanupError)
  })
}
