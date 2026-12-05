import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
export const useScrollEffects = () => {
  const ref = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => {
    const root = ref.current
    if (!root || !('IntersectionObserver' in window)) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let observer
    let mutations
    const stop = () => {
      observer?.disconnect()
      mutations?.disconnect()
      root
        .querySelectorAll('.harvest-reveal')
        .forEach((node) => node.classList.remove('harvest-reveal'))
    }
    const start = () => {
      stop()
      if (preference.matches) return
      const seen = new WeakSet()
      const belowFold = new WeakSet()
      observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              belowFold.add(entry.target)
              return
            }
            // Above-the-fold content should be fully visible on first paint.
            if (!belowFold.has(entry.target)) {
              observer.unobserve(entry.target)
              return
            }
            entry.target.classList.add('harvest-reveal')
            observer.unobserve(entry.target)
          }),
        { threshold: 0.08 },
      )
      const scan = () =>
        root.querySelectorAll('section:not(.harvest-hero) > .container-premium').forEach((node) => {
          if (seen.has(node)) return
          seen.add(node)
          observer.observe(node)
        })
      scan()
      mutations = new MutationObserver(scan)
      mutations.observe(root, { childList: true, subtree: true })
    }
    start()
    preference.addEventListener('change', start)
    return () => {
      stop()
      preference.removeEventListener('change', start)
    }
  }, [pathname])
  return ref
}
