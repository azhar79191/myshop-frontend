import assert from 'node:assert/strict'
import test from 'node:test'
import { canReloadForUpdate, startServiceWorkerUpdates } from '../src/utils/serviceWorkerUpdates.js'

const fixture = (controlled = true) => {
  const serviceWorker = new EventTarget()
  serviceWorker.controller = controlled ? {} : null
  const registration = new EventTarget()
  let checks = 0
  registration.update = async () => {
    checks++
  }
  serviceWorker.register = async (url, options) => {
    assert.equal(url, '/sw.js')
    assert.equal(options.updateViaCache, 'none')
    return registration
  }
  const document = new EventTarget()
  document.visibilityState = 'visible'
  document.activeElement = null
  document.querySelector = () => null
  let reloads = 0
  let interval
  const window = new EventTarget()
  Object.assign(window, {
    navigator: { serviceWorker, onLine: true },
    location: { reload: () => reloads++ },
    setInterval: (_fn, period) => {
      interval = period
      return 1
    },
    clearInterval() {},
  })
  return {
    window,
    document,
    serviceWorker,
    registration,
    reloads: () => reloads,
    checks: () => checks,
    interval: () => interval,
  }
}

test('updates and another tab changing the controller never reload without an explicit choice', async () => {
  const f = fixture()
  let update
  const stop = await startServiceWorkerUpdates(f.window, f.document, (value) => {
    update = value
  })
  f.serviceWorker.dispatchEvent(new Event('controllerchange'))
  assert.equal(f.reloads(), 0)
  assert.ok(update)
  f.document.visibilityState = 'hidden'
  assert.equal(update.applyUpdate(), false)
  f.document.visibilityState = 'visible'
  f.document.querySelector = () => ({})
  assert.equal(update.applyUpdate(), false)
  f.document.querySelector = () => null
  assert.equal(update.applyUpdate(), true)
  f.serviceWorker.dispatchEvent(new Event('controllerchange'))
  assert.equal(f.reloads(), 1)
  assert.equal(f.interval(), 3600000)
  for (let i = 0; i < 5; i++) f.document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(f.checks(), 1)
  stop()
})

test('waiting workers activate only after the visitor chooses a safe reload', async () => {
  const f = fixture()
  const messages = []
  f.registration.waiting = { postMessage: (value) => messages.push(value) }
  let update
  const stop = await startServiceWorkerUpdates(f.window, f.document, (value) => {
    update = value
  })
  assert.equal(messages.length, 0)
  f.document.activeElement = { matches: () => true }
  assert.equal(canReloadForUpdate(f.document), false)
  assert.equal(update.applyUpdate(), false)
  assert.equal(messages.length, 0)
  f.document.activeElement = null
  assert.equal(update.applyUpdate(), true)
  assert.deepEqual(messages, [{ type: 'SKIP_WAITING' }])
  assert.equal(f.reloads(), 0)
  f.serviceWorker.dispatchEvent(new Event('controllerchange'))
  assert.equal(f.reloads(), 1)
  stop()
})

test('first install stays on the current page and cleanup removes controller listeners', async () => {
  const f = fixture(false)
  let notices = 0
  const stop = await startServiceWorkerUpdates(f.window, f.document, () => notices++)
  f.serviceWorker.controller = {}
  f.serviceWorker.dispatchEvent(new Event('controllerchange'))
  assert.equal(f.reloads(), 0)
  assert.equal(notices, 0)
  stop()
  f.serviceWorker.dispatchEvent(new Event('controllerchange'))
  assert.equal(notices, 0)
})

test('registration failure removes draft listeners rather than leaving a broken update loop', async () => {
  const f = fixture()
  f.serviceWorker.register = async () => {
    throw Error('offline')
  }
  await assert.rejects(startServiceWorkerUpdates(f.window, f.document), /offline/)
  const form = { hasAttribute: () => false, dataset: {} }
  const event = new Event('input')
  Object.defineProperty(event, 'target', { value: { closest: () => form } })
  f.document.dispatchEvent(event)
  assert.equal(form.dataset.updateDirty, undefined)
})
