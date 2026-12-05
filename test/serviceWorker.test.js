import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

test('service worker activation removes the legacy API cache', async () => {
  const handlers = new Map()
  const deleted = []
  const script = await readFile(new URL('../public/sw-cleanup.js', import.meta.url), 'utf8')
  vm.runInNewContext(script, {
    self: { addEventListener: (name, handler) => handlers.set(name, handler) },
    caches: {
      delete: async (name) => {
        deleted.push(name)
        return true
      },
    },
  })
  let cleanup
  handlers.get('activate')({
    waitUntil: (promise) => {
      cleanup = promise
    },
  })
  await cleanup
  assert.deepEqual(deleted, ['api-cache'])
})
