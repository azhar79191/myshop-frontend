import { useEffect, useState } from 'react'
import { Home, Box, Settings, Mail, ClipboardList, MoreHorizontal } from 'lucide-react'
import { Localized, T } from '../../i18n/Language'
import { Link, useLocation } from '../../routing/localizedRouter'
import { useQuote } from '../../contexts/QuoteContext'
import Modal from '../ui/Modal'
import { Info, Tags, Images } from 'lucide-react'

const mainItems = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Products', path: '/products', icon: Box },
  { name: 'Services', path: '/services', icon: Settings },
  { name: 'Contact', path: '/contact', icon: Mail },
]

const moreItems = [
  { name: 'About Us', path: '/about', icon: Info },
  { name: 'Brands', path: '/brands', icon: Tags },
  { name: 'Media', path: '/media', icon: Images },
]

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
      <Modal
        open={showMore}
        onClose={() => setShowMore(false)}
        title="More Pages"
        mobileOnly
        className="site-mobile-menu"
      >
        <div className="site-more-links">
          {moreItems.map(({ name, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              aria-current={active(path) ? 'page' : undefined}
              onClick={() => setShowMore(false)}
            >
              <Icon size={24} />
              <T>{name}</T>
            </Link>
          ))}
        </div>
      </Modal>

      <Localized
        as="nav"
        className="mobile-bottom-nav site-bottom-nav lg:hidden"
        aria-label="Mobile bottom navigation"
      >
        {mainItems.map(({ name, path, icon: Icon }) => (
          <Link key={path} to={path} aria-current={active(path) ? 'page' : undefined}>
            <Icon size={21} />
            <span>
              <T>{name}</T>
            </span>
          </Link>
        ))}

        {/* Quote tab with badge */}
        <Link
          to="/quote"
          aria-label={`Quote (${quoteCount})`}
          aria-current={active('/quote') ? 'page' : undefined}
          className="mobile-bottom-nav-quote"
        >
          <span className="mobile-quote-icon-wrap">
            <ClipboardList size={21} />
            {quoteCount > 0 && (
              <span className="mobile-quote-badge" aria-hidden="true">
                {quoteCount > 9 ? '9+' : quoteCount}
              </span>
            )}
          </span>
          <span>
            <T>Quote</T>
          </span>
        </Link>

        <Localized
          as="button"
          type="button"
          onClick={() => setShowMore(true)}
          aria-label="More pages"
          aria-haspopup="dialog"
          aria-expanded={showMore}
        >
          <MoreHorizontal size={21} />
          <span>
            <T>More</T>
          </span>
        </Localized>
      </Localized>
    </>
  )
}
