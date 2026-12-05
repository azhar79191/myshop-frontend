import '../../styles/dialog.css'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Localized, T } from '../../i18n/Language'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'

// Native dialogs provide focus containment, background inertness and Escape support.
export default function Modal({
  open,
  onClose,
  title,
  children,
  className = '',
  mobileOnly = false,
}) {
  const dialog = useRef(null)
  const close = useRef(onClose)
  const titleId = useId()
  close.current = onClose
  useBodyScrollLock(open)
  useEffect(() => {
    if (!open) return
    const element = dialog.current
    const previous = document.activeElement
    element.showModal()
    const breakpoint = window.matchMedia('(min-width: 1024px)')
    const resize = () => {
      if (mobileOnly && breakpoint.matches) close.current()
    }
    breakpoint.addEventListener('change', resize)
    resize()
    return () => {
      breakpoint.removeEventListener('change', resize)
      element.close()
      if (previous?.isConnected) previous.focus()
    }
  }, [open, mobileOnly])
  if (!open) return null
  return createPortal(
    <dialog
      ref={dialog}
      className={`site-modal ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="site-modal-content">
        <header className="site-modal-header">
          <h2 id={titleId}>
            <T>{title}</T>
          </h2>
          <Localized
            as="button"
            type="button"
            className="site-icon-button"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={22} />
          </Localized>
        </header>
        {children}
      </div>
    </dialog>,
    document.body,
  )
}
