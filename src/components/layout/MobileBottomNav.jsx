import { useEffect, useState } from 'react'
import {
  Home,
  Box,
  Settings,
  Mail,
  MoreHorizontal,
  Info,
  Tags,
  BookOpen,
  HelpCircle,
  Shield,
  FileText,
  X,
  ClipboardList,
} from 'lucide-react'
import { Localized, T } from '../../i18n/Language'
import { Link, useLocation } from '../../routing/localizedRouter'
import { useQuote } from '../../contexts/QuoteContext'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'

const mainItems = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Products', path: '/products', icon: Box },
  { name: 'Services', path: '/services', icon: Settings },
  { name: 'About Us', path: '/about', icon: Info },
]

const moreItems = [
  { name: 'Quote', path: '/quote', icon: ClipboardList },
  { name: 'Contact', path: '/contact', icon: Mail },
  { name: 'Brands', path: '/brands', icon: Tags },
  { name: 'Blog', path: '/blog', icon: BookOpen },
  { name: 'FAQ', path: '/faq', icon: HelpCircle },
  { name: 'Privacy Policy', path: '/privacy-policy', icon: Shield },
  { name: 'Terms of Service', path: '/terms-and-conditions', icon: FileText },
]

function MoreSheet({ open, onClose, pathname, quoteCount }) {
  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const active = (path) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path)

  return (
    <>
      <div
        className={`more-sheet-overlay${open ? ' is-open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        className={`more-sheet${open ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="More navigation options"
      >
        <div className="more-sheet-handle" aria-hidden="true" />
        <div className="more-sheet-header">
          <span className="more-sheet-title">
            <T>More</T>
          </span>
          <Localized
            as="button"
            type="button"
            className="more-sheet-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} aria-hidden="true" />
          </Localized>
        </div>
        <nav className="more-sheet-nav" aria-label="Additional navigation">
          {moreItems.map(({ name, path, icon: Icon }) => {
            const isQuote = path === '/quote'
            const isCurrent = active(path)
            return (
              <Link
                key={path}
                to={path}
                className={`more-sheet-link${isCurrent ? ' is-active' : ''}`}
                onClick={onClose}
                aria-current={isCurrent ? 'page' : undefined}
                aria-label={isQuote && quoteCount > 0 ? `Quote (${quoteCount})` : undefined}
              >
                <span className="more-sheet-link-icon">
                  <Icon size={18} aria-hidden="true" />
                  {isQuote && quoteCount > 0 && (
                    <span className="mbn-badge" aria-hidden="true">
                      {quoteCount > 9 ? '9+' : quoteCount}
                    </span>
                  )}
                </span>
                <T>{name}</T>
              </Link>
            )
          })}
        </nav>
      </div>
    </>
  )
}

export default function MobileBottomNav() {
  const location = useLocation()
  const { items } = useQuote()
  const [showMore, setShowMore] = useState(false)
  const quoteCount = items.reduce((sum, item) => sum + item.quantity, 0)

  useEffect(() => {
    setShowMore(false)
  }, [location.pathname, location.search, location.hash, location.key])

  const active = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <>
      <MoreSheet
        open={showMore}
        onClose={() => setShowMore(false)}
        pathname={location.pathname}
        quoteCount={quoteCount}
      />

      <Localized
        as="nav"
        className="mobile-bottom-nav site-bottom-nav lg:hidden"
        aria-label="Mobile bottom navigation"
      >
        {mainItems.map(({ name, path, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`mbn-item${active(path) ? ' is-active' : ''}`}
            aria-current={active(path) ? 'page' : undefined}
          >
            <Icon size={20} aria-hidden="true" />
            <span>
              <T>{name}</T>
            </span>
          </Link>
        ))}

        <Localized
          as="button"
          type="button"
          className={`mbn-item${showMore || moreItems.some(({ path }) => active(path)) ? ' is-active' : ''}`}
          onClick={() => setShowMore(true)}
          aria-label="More pages"
          aria-haspopup="dialog"
          aria-expanded={showMore}
        >
          <MoreHorizontal size={20} aria-hidden="true" />
          <span>
            <T>More</T>
          </span>
        </Localized>
      </Localized>
    </>
  )
}
