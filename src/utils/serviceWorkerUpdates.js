export const canReloadForUpdate = (document) =>
  document.visibilityState !== 'hidden' &&
  !document.activeElement?.matches('input, textarea, select, [contenteditable="true"]') &&
  !document.querySelector('form[data-unsaved-changes="true"], form[data-update-dirty="true"]')

// An update must never take a visitor away from a page or discard their work.
export const startServiceWorkerUpdates = async (window, document, notify = () => {}) => {
  const serviceWorker = window.navigator.serviceWorker
  let registration
  let approved = false
  let controlled = Boolean(serviceWorker.controller)
  let changed = false
  let reloading = false
  let stopped = false
  let timer
  let lastCheck = 0
  let installing
  const reload = () => {
    if (stopped || reloading || !approved || !canReloadForUpdate(document)) return false
    reloading = true
    window.location.reload()
    return true
  }
  const applyUpdate = () => {
    if (stopped || !canReloadForUpdate(document)) return false
    approved = true
    if (registration?.waiting) registration.waiting.postMessage({ type: 'SKIP_WAITING' })
    else if (changed) reload()
    else return false
    return true
  }
  const announce = () => {
    if (!stopped) notify({ applyUpdate })
  }
  const controllerChanged = () => {
    if (!controlled) {
      controlled = true
      return
    }
    changed = true
    if (!approved || !reload()) announce()
  }
  const installed = () => {
    if (installing?.state === 'installed' && serviceWorker.controller) announce()
  }
  const watchInstall = () => {
    installing?.removeEventListener('statechange', installed)
    installing = registration.installing
    installing?.addEventListener('statechange', installed)
    installed()
  }
  const markDraft = (event) => {
    const form = event.target.closest?.('form')
    if (form && !form.hasAttribute('data-unsaved-changes')) form.dataset.updateDirty = 'true'
  }
  const check = () => {
    if (stopped || document.visibilityState === 'hidden' || window.navigator.onLine === false)
      return
    const now = Date.now()
    if (now - lastCheck < 60 * 60 * 1000) return
    lastCheck = now
    registration.update().catch(() => {})
  }
  const stop = () => {
    stopped = true
    if (timer !== undefined) window.clearInterval(timer)
    serviceWorker.removeEventListener('controllerchange', controllerChanged)
    registration?.removeEventListener('updatefound', watchInstall)
    installing?.removeEventListener('statechange', installed)
    document.removeEventListener('input', markDraft)
    document.removeEventListener('change', markDraft)
    document.removeEventListener('visibilitychange', check)
    window.removeEventListener?.('online', check)
  }
  serviceWorker.addEventListener('controllerchange', controllerChanged)
  document.addEventListener('input', markDraft)
  document.addEventListener('change', markDraft)
  try {
    registration = await serviceWorker.register('/sw.js', { updateViaCache: 'none' })
    registration.addEventListener('updatefound', watchInstall)
    watchInstall()
    if (registration.waiting) announce()
    document.addEventListener('visibilitychange', check)
    window.addEventListener?.('online', check)
    timer = window.setInterval(check, 60 * 60 * 1000)
    check()
    return stop
  } catch (error) {
    stop()
    throw error
  }
}
