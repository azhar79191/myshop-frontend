import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const legacyCaches = [
  'api-cache',
  'used-fonts-v1',
  'google-fonts',
  'gstatic-fonts',
  'unsplash-images',
  'cloudinary-images',
  'google-fonts-cache',
  'gstatic-fonts-cache',
  'unsplash-images-cache',
  'workbox-precache-v2-https://shop.example/',
  'workbox-runtime-https://shop.example/',
]

test('legacy cleanup unregisters this site worker and deletes only its PWA caches', async () => {
  const deleted = []
  let siteWorkerUnregistered = false
  const registrations = [
    {
      scope: 'https://shop.example/',
      active: { scriptURL: 'https://shop.example/sw.js' },
      unregister: async () => {
        siteWorkerUnregistered = true
        return true
      },
    },
    {
      scope: 'https://shop.example/admin/',
      active: { scriptURL: 'https://shop.example/admin/sw.js' },
      unregister: async () => assert.fail('unrelated service worker was unregistered'),
    },
  ]
  const script = await readFile(
    new URL('../public/legacy-service-worker-cleanup.js', import.meta.url),
    'utf8',
  )
  const messageHandlers = new Map()
  const migrationStorage = new Map()
  let registrationLookups = 0
  let cacheLookups = 0
  const window = {
    location: {
      href: 'https://shop.example/products',
      origin: 'https://shop.example',
      reload() {
        this.reloaded = true
      },
    },
    localStorage: {
      getItem: (key) => migrationStorage.get(key) || null,
      setItem: (key, value) => migrationStorage.set(key, value),
    },
    caches: {},
  }
  const caches = {
    keys: async () => {
      cacheLookups++
      return [
        ...legacyCaches,
        'workbox-precache-v2-https://shop.example/admin/',
        'unrelated-site-cache',
      ]
    },
    delete: async (name) => {
      deleted.push(name)
      return true
    },
  }
  vm.runInNewContext(script, {
    URL,
    window,
    navigator: {
      serviceWorker: {
        getRegistrations: async () => {
          registrationLookups++
          return registrations
        },
        addEventListener: (name, handler) => messageHandlers.set(name, handler),
      },
    },
    caches,
    console,
  })
  await new Promise((resolve) => setImmediate(resolve))

  assert.equal(siteWorkerUnregistered, true)
  assert.deepEqual(deleted, legacyCaches)
  assert.equal(migrationStorage.get('bsc:legacy-pwa-removal-v1'), 'complete')
  messageHandlers.get('message')({ data: { type: 'PWA_REMOVED' } })
  assert.equal(window.location.reloaded, true)

  vm.runInNewContext(script, {
    URL,
    window,
    navigator: {
      serviceWorker: {
        getRegistrations: async () => {
          registrationLookups++
          return registrations
        },
        addEventListener: () => {},
      },
    },
    caches,
    console,
  })
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(registrationLookups, 1)
  assert.equal(cacheLookups, 1)
})

test('the retirement worker skips waiting, cleans PWA caches, and unregisters itself', async () => {
  const handlers = new Map()
  const deleted = []
  const messages = []
  let claimed = false
  let unregistered = false
  let skippedWaiting = false
  const script = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8')
  const client = { postMessage: (message) => messages.push(message) }
  const self = {
    addEventListener: (name, handler) => handlers.set(name, handler),
    skipWaiting: async () => {
      skippedWaiting = true
    },
    clients: {
      claim: async () => {
        claimed = true
      },
      matchAll: async () => [client],
    },
    registration: {
      scope: 'https://shop.example/',
      unregister: async () => {
        unregistered = true
      },
    },
  }
  vm.runInNewContext(script, {
    self,
    caches: {
      keys: async () => [
        ...legacyCaches,
        'workbox-precache-v2-https://shop.example/admin/',
        'unrelated-site-cache',
      ],
      delete: async (name) => {
        deleted.push(name)
        return true
      },
    },
    Promise,
    Set,
  })

  let install
  handlers.get('install')({ waitUntil: (promise) => (install = promise) })
  await install
  let activate
  handlers.get('activate')({ waitUntil: (promise) => (activate = promise) })
  await activate

  assert.equal(skippedWaiting, true)
  assert.deepEqual(deleted, legacyCaches)
  assert.equal(claimed, true)
  assert.equal(unregistered, true)
  assert.equal(messages.length, 1)
  assert.equal(messages[0].type, 'PWA_REMOVED')
  assert.equal(handlers.has('fetch'), false)
})

test('the shipped site has no PWA manifest or app service-worker registration', async () => {
  const [entry, main, app, documentHook, config, vercel, translations] = await Promise.all([
    readFile(new URL('../index.html', import.meta.url), 'utf8'),
    readFile(new URL('../src/main.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/App.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/hooks/useSiteDocument.js', import.meta.url), 'utf8'),
    readFile(new URL('../vite.config.js', import.meta.url), 'utf8'),
    readFile(new URL('../vercel.json', import.meta.url), 'utf8'),
    readFile(new URL('../src/i18n/urAudit.js', import.meta.url), 'utf8'),
  ])
  assert.doesNotMatch(entry, /rel=["']manifest["']/)
  assert.match(entry, /legacy-service-worker-cleanup\.js/)
  assert.doesNotMatch(main + app, /serviceWorker\.register|AppUpdateNotice/)
  assert.doesNotMatch(documentHook, /manifest|createObjectURL|application\/manifest/i)
  assert.match(documentHook, /meta\[name="theme-color"\]/)
  assert.doesNotMatch(config, /VitePWA|vite-plugin-pwa|workbox/i)
  assert.doesNotMatch(
    translations,
    /A new website version is available|Reload when ready|Updating website\.\.\./,
  )
  assert.match(vercel, /"source": "\/sw\.js"[\s\S]*?"no-cache, no-store, must-revalidate"/)
  await assert.rejects(readFile(new URL('../public/manifest.json', import.meta.url)), {
    code: 'ENOENT',
  })
})
