import BrandMark from '../ui/BrandMark'
import { Localized } from '../../i18n/Language'
import { LanguageSwitch, T } from '../../i18n/Language'
import { useQuote } from '../../contexts/QuoteContext'
import { useEffect, useState } from 'react'
import { Link, useLocation } from '../../routing/localizedRouter'
import { ArrowUpRight, Search, ClipboardList } from 'lucide-react'
import { useSiteSettings } from '../../hooks/useSiteSettings'
const links = [
  ['Home', '/'],
  ['About', '/about'],
  ['Products', '/products'],
  ['Services', '/services'],
  ['Brands', '/brands'],
  ['Media', '/media'],
  ['FAQ', '/faq'],
]
const Navbar = () => {
  const { items } = useQuote()
  const { siteName, tagline } = useSiteSettings()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, {
      passive: true,
    })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <header className={`harvest-header ${scrolled ? 'harvest-header-scrolled' : ''}`}>
      <div className="container-premium harvest-nav">
        <Localized as={Link} to="/" className="harvest-brand" aria-label={`${siteName} home`}>
          <BrandMark />
          <span>
            <strong>
              <T>{siteName}</T>
            </strong>
            <small>
              <T>{tagline}</T>
            </small>
          </span>
        </Localized>
        <Localized
          as="nav"
          aria-label="Main navigation"
          className="harvest-desktop-links hidden items-center"
        >
          <T>
            {links.map(([label, path]) => (
              <Link
                key={path}
                to={path}
                aria-current={
                  (path === '/' ? pathname === '/' : pathname.startsWith(path)) ? 'page' : undefined
                }
                className="harvest-nav-link"
              >
                <T>{label}</T>
              </Link>
            ))}
          </T>
        </Localized>
        <div className="harvest-nav-actions flex items-center gap-3">
          <LanguageSwitch />
          <Localized
            as={Link}
            className="quote-nav quote-basket-link"
            to="/quote"
            aria-label={`Quote (${items.reduce((sum, item) => sum + item.quantity, 0)})`}
          >
            <ClipboardList size={16} aria-hidden="true" />
            <span className="quote-basket-label">
              <T>Quote</T>
            </span>{' '}
            <bdi dir="ltr">({items.reduce((sum, item) => sum + item.quantity, 0)})</bdi>
          </Localized>
          <Localized
            as={Link}
            to="/products"
            aria-label="Search products"
            className="harvest-nav-search"
          >
            <Search size={20} />
          </Localized>
          <Link to="/contact" className="harvest-button hidden sm:inline-flex">
            <T>Let’s talk </T>
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </header>
  )
}
export default Navbar
