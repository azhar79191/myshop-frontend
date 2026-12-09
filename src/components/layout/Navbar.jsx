import BrandMark from '../ui/BrandMark'
import { Localized } from '../../i18n/Language'
import { LanguageSwitch, T } from '../../i18n/Language'
import { useQuote } from '../../contexts/QuoteContext'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from '../../routing/localizedRouter'
import { ArrowUpRight, Search, ClipboardList, ChevronDown } from 'lucide-react'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { getServiceEntries, groupServiceEntries } from '../../utils/servicePages'
import { getServiceIcon } from '../../data/serviceIcons'
import '../../styles/serviceNavigation.css'
const links = [
  ['Home', '/'],
  ['About', '/about'],
  ['Products', '/products'],
  ['Services', '/services'],
  ['Brands', '/brands'],
  ['Media', '/media'],
  ['FAQ', '/faq'],
]

const ServicesMenu = ({ services, pathname }) => {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const toggleRef = useRef(null)
  const groups = groupServiceEntries(getServiceEntries(services))

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return undefined

    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div
      ref={menuRef}
      className="harvest-service-menu"
      onMouseLeave={() => {
        if (!menuRef.current?.contains(document.activeElement)) setOpen(false)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <div className="harvest-service-menu-controls">
        <Link
          to="/services"
          className={`harvest-nav-link ${pathname.includes('/services') ? 'is-current' : ''}`}
          aria-current={pathname.includes('/services') ? 'page' : undefined}
          onMouseEnter={() => setOpen(true)}
        >
          <T>Services</T>
        </Link>
        <Localized
          as="button"
          ref={toggleRef}
          type="button"
          className="harvest-service-menu-toggle"
          aria-label="Toggle services menu"
          aria-expanded={open}
          aria-controls="harvest-service-mega-menu"
          onClick={() => setOpen((current) => !current)}
        >
          <ChevronDown size={14} aria-hidden="true" />
        </Localized>
      </div>
      <div
        id="harvest-service-mega-menu"
        className={`harvest-mega-menu ${open ? 'is-open' : ''}`}
        aria-hidden={!open}
        hidden={!open}
      >
        <div className="container-premium harvest-mega-menu-inner">
          <div className="harvest-mega-menu-heading">
            <div>
              <p className="farm-eyebrow">
                <T>Services</T>
              </p>
              <h2>
                <T>Practical support for every stage of your farm</T>
              </h2>
            </div>
            <Link to="/services" className="harvest-mega-all-link" onClick={() => setOpen(false)}>
              <T>Explore all services</T>
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          {groups.length > 0 ? (
            <div className="harvest-mega-groups">
              {groups.map(({ category, services: groupServices }) => (
                <section key={category} className="harvest-mega-group">
                  <h3>
                    <T>{category}</T>
                  </h3>
                  <div className="harvest-mega-service-list">
                    {groupServices.map(({ service, slug }) => {
                      const Icon = getServiceIcon(service.icon)
                      return (
                        <Link
                          key={slug}
                          to={`/services/${slug}`}
                          className="harvest-mega-service-link"
                          onClick={() => setOpen(false)}
                        >
                          <span className="harvest-mega-service-icon">
                            <Icon aria-hidden="true" />
                          </span>
                          <span className="harvest-mega-service-copy">
                            <strong>
                              <T>{service.title}</T>
                            </strong>
                            {service.description && (
                              <span>
                                <T>{service.description}</T>
                              </span>
                            )}
                          </span>
                          <ArrowUpRight
                            className="harvest-mega-service-arrow"
                            size={16}
                            aria-hidden="true"
                          />
                        </Link>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <p className="harvest-mega-empty">
              <T>Explore our agricultural services and contact us for help.</T>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

const Navbar = () => {
  const { items } = useQuote()
  const { siteName, tagline, services = [] } = useSiteSettings()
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
            {links.map(([label, path]) =>
              path === '/services' ? (
                <ServicesMenu key={path} services={services} pathname={pathname} />
              ) : (
                <Link
                  key={path}
                  to={path}
                  aria-current={
                    (path === '/' ? pathname === '/' : pathname.startsWith(path))
                      ? 'page'
                      : undefined
                  }
                  className="harvest-nav-link"
                >
                  <T>{label}</T>
                </Link>
              ),
            )}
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
