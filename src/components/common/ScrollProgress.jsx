import { useEffect, useRef } from 'react'

// Read document geometry only when its size changes, not on every animation frame.
export default function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    let range = 1
    let frame = 0
    const paint = () => {
      frame = 0
      if (ref.current)
        ref.current.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / range))})`
    }
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const resize = () => {
      range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scroll()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(document.body)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', resize)
    resize()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', resize)
    }
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="site-scroll-progress"
      style={{ transform: 'scaleX(0)' }}
    />
  )
}
