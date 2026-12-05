import { useEffect, useRef, useState } from 'react'

// Mount lower homepage sections near the viewport, so their lazy imports and
// effects do not compete with the first screen. Keep space while loading.
export default function DeferredSection({ children }) {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setReady(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReady(true)
          observer.disconnect()
        }
      },
      { rootMargin: '600px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} style={ready ? undefined : { minHeight: 400 }}>
      {ready ? children : null}
    </div>
  )
}
