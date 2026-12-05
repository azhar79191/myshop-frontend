import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Search, SearchX } from 'lucide-react'
import { useLanguage, T } from '../../i18n/Language'
import { filterSelectOptions, nextSelectIndex } from '../../utils/selectOptions'
import '../../styles/adminSelect.css'

export default function AdminSelect({
  id,
  name,
  value = '',
  onChange,
  options = [],
  placeholder = 'Select an option',
  className = '',
  disabled = false,
  required = false,
  ...accessibility
}) {
  const { t, locale } = useLanguage()
  const generated = useId()
  const controlId = id || `select-${generated}`
  const listId = `${controlId}-options`
  const root = useRef(null),
    trigger = useRef(null),
    panel = useRef(null),
    search = useRef(null),
    optionNodes = useRef([])
  const [isOpen, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [position, setPosition] = useState(null)
  const [invalid, setInvalid] = useState(false)
  const selected = options.find((option) => String(option.value) === String(value))
  const filtered = useMemo(() => filterSelectOptions(options, query, t), [options, query, t])
  const close = (restore) => {
    setOpen(false)
    if (restore) trigger.current?.focus({ preventScroll: true })
  }
  const open = (initialQuery = '') => {
    if (disabled || trigger.current?.matches(':disabled')) return
    setQuery(initialQuery)
    const rows = filterSelectOptions(options, initialQuery, t)
    const selectedIndex = rows.findIndex(
      (option) => !option.disabled && String(option.value) === String(value),
    )
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : nextSelectIndex(rows, -1, 1))
    setPosition(null)
    setOpen(true)
  }
  const choose = (option) => {
    if (!option || option.disabled || trigger.current?.matches(':disabled')) return
    onChange?.(option.value)
    setInvalid(false)
    close(true)
  }
  useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])
  useEffect(() => {
    const observer = new MutationObserver(() => {
      if (trigger.current?.matches(':disabled')) setOpen(false)
    })
    let ancestor = root.current?.parentElement
    while (ancestor) {
      if (ancestor.tagName === 'FIELDSET')
        observer.observe(ancestor, { attributes: true, attributeFilter: ['disabled'] })
      ancestor = ancestor.parentElement
    }
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => {
    if (!isOpen) return
    const place = () => {
      const rect = trigger.current.getBoundingClientRect()
      const viewport = window.visualViewport
      const topEdge = (viewport?.offsetTop || 0) + 8,
        leftEdge = (viewport?.offsetLeft || 0) + 8
      const bottomEdge = topEdge + (viewport?.height || window.innerHeight) - 16
      const rightEdge = leftEdge + (viewport?.width || window.innerWidth) - 16
      const below = bottomEdge - rect.bottom - 6,
        above = Math.min(rect.top, bottomEdge) - topEdge - 6
      const showBelow = below >= 160 || below >= above
      const available = showBelow ? below : above
      const height = Math.max(70, Math.min(340, available, bottomEdge - topEdge))
      const width = Math.min(rect.width, rightEdge - leftEdge)
      setPosition({
        left: Math.max(leftEdge, Math.min(rect.left, rightEdge - width)),
        width,
        maxHeight: height,
        ...(showBelow
          ? { top: Math.max(topEdge, Math.min(rect.bottom + 6, bottomEdge - height)) }
          : { bottom: window.innerHeight - Math.min(rect.top - 6, bottomEdge) }),
      })
    }
    place()
    const outside = (event) => {
      if (!root.current?.contains(event.target) && !panel.current?.contains(event.target))
        setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    window.visualViewport?.addEventListener('resize', place)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      window.visualViewport?.removeEventListener('resize', place)
    }
  }, [isOpen])
  useLayoutEffect(() => {
    if (isOpen) search.current?.focus({ preventScroll: true })
  }, [isOpen])
  useEffect(() => {
    if (isOpen) optionNodes.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, isOpen])
  const searchKeys = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((current) =>
        nextSelectIndex(filtered, current, event.key === 'ArrowDown' ? 1 : -1),
      )
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(filtered[activeIndex])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close(true)
    } else if (event.key === 'Tab') {
      event.preventDefault()
      const elements = [
        ...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]'),
      ].filter(
        (element) =>
          element.tabIndex >= 0 &&
          !element.matches(':disabled') &&
          element.getClientRects().length &&
          !panel.current?.contains(element),
      )
      const index = elements.indexOf(trigger.current),
        target = elements[index + (event.shiftKey ? -1 : 1)]
      close(false)
      ;(target || trigger.current)?.focus()
    }
  }
  const active =
    filtered[activeIndex] && !filtered[activeIndex].disabled
      ? `${listId}-${activeIndex}`
      : undefined
  const portalTarget =
    trigger.current?.closest('dialog[open]') ||
    (typeof document !== 'undefined' ? document.body : null)
  return (
    <div ref={root} className={`admin-select admin-search-select ${className}`}>
      <button
        ref={trigger}
        id={controlId}
        type="button"
        className={`admin-select-trigger ${isOpen ? 'admin-select-trigger-open' : ''} ${!selected ? 'admin-select-placeholder' : ''}`}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-required={required || undefined}
        aria-invalid={invalid || accessibility['aria-invalid']}
        aria-label={accessibility['aria-label'] ? t(accessibility['aria-label']) : undefined}
        aria-describedby={accessibility['aria-describedby']}
        onClick={() => (isOpen ? close(false) : open())}
        onKeyDown={(event) => {
          if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault()
            open()
          } else if (
            event.key.length === 1 &&
            event.key !== ' ' &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey
          ) {
            event.preventDefault()
            open(event.key)
          }
        }}
      >
        <span className="admin-select-value">{t(selected?.label ?? placeholder)}</span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={isOpen ? 'admin-select-arrow-open' : ''}
        />
      </button>
      <select
        className="admin-select-native"
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        value={value ?? ''}
        required={required}
        disabled={disabled}
        onFocus={() => trigger.current?.focus()}
        onInvalid={(event) => {
          event.preventDefault()
          setInvalid(true)
          open()
        }}
        onChange={(event) => onChange?.(event.target.value)}
      >
        {!options.some((option) => String(option.value) === '') && (
          <option value="">{t(placeholder)}</option>
        )}
        {options.map((option, index) => (
          <option key={`${option.value}:${index}`} value={option.value} disabled={option.disabled}>
            {t(option.label)}
          </option>
        ))}
      </select>
      {isOpen &&
        portalTarget &&
        createPortal(
          <div
            ref={panel}
            className="admin-select-popover"
            dir={locale === 'ur' ? 'rtl' : 'ltr'}
            lang={locale}
            style={{ ...position, visibility: position ? 'visible' : 'hidden' }}
            onBlur={(event) => {
              if (
                event.relatedTarget &&
                !event.currentTarget.contains(event.relatedTarget) &&
                event.relatedTarget !== trigger.current
              )
                close(false)
            }}
          >
            <div className="admin-select-search">
              <Search size={17} aria-hidden="true" />
              <input
                ref={search}
                role="combobox"
                aria-label={t('Search options')}
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={active}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t('Search options...')}
                value={query}
                onChange={(event) => {
                  const next = event.target.value
                  setQuery(next)
                  setActiveIndex(nextSelectIndex(filterSelectOptions(options, next, t), -1, 1))
                }}
                onKeyDown={searchKeys}
              />
            </div>
            <div
              id={listId}
              role="listbox"
              aria-label={t('Options')}
              className="admin-select-results"
            >
              {filtered.map((option, index) => (
                <button
                  key={`${option.value}:${index}`}
                  ref={(node) => {
                    optionNodes.current[index] = node
                  }}
                  id={`${listId}-${index}`}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={String(option.value) === String(value)}
                  disabled={option.disabled}
                  className={`admin-select-result ${index === activeIndex ? 'is-active' : ''}`}
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseEnter={() => {
                    if (!option.disabled) setActiveIndex(index)
                  }}
                  onClick={() => choose(option)}
                >
                  <span>{t(option.label)}</span>
                  {String(option.value) === String(value) && <Check size={17} aria-hidden="true" />}
                </button>
              ))}
            </div>
            {!filtered.length && (
              <div className="admin-select-empty" role="status">
                <SearchX size={22} aria-hidden="true" />
                <span>
                  <T>No matching options</T>
                </span>
              </div>
            )}
          </div>,
          portalTarget,
        )}
    </div>
  )
}
