import { useEffect, useState } from 'react'
import { T } from '../../i18n/Language'
import { startServiceWorkerUpdates } from '../../utils/serviceWorkerUpdates'

export default function AppUpdateNotice() {
  const [update, setUpdate] = useState(null)
  const [blocked, setBlocked] = useState(false)
  const [applying, setApplying] = useState(false)
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    let dispose
    let stopped = false
    const start = () =>
      startServiceWorkerUpdates(window, document, (value) => {
        if (!stopped) {
          setUpdate(value)
          setApplying(false)
        }
      })
        .then((stop) => {
          if (stopped) stop()
          else dispose = stop
        })
        .catch((error) => console.error('Service Worker registration failed:', error))
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      stopped = true
      window.removeEventListener('load', start)
      dispose?.()
    }
  }, [])
  if (!update) return null
  return (
    <aside className="app-update-notice" aria-live="polite">
      <p>
        <T>A new website version is available.</T>
      </p>
      {blocked && (
        <p>
          <T>Finish or save your form before reloading.</T>
        </p>
      )}
      <div>
        <button
          type="button"
          disabled={applying}
          onClick={() => {
            const started = update.applyUpdate()
            setBlocked(!started)
            setApplying(started)
          }}
        >
          <T>{applying ? 'Updating website...' : 'Reload when ready'}</T>
        </button>
        <button type="button" disabled={applying} onClick={() => setUpdate(null)}>
          <T>Later</T>
        </button>
      </div>
    </aside>
  )
}
