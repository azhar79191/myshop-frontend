import BrandMark from '../ui/BrandMark'
import { Localized } from '../../i18n/Language'
import { LanguageSwitch, T } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from '../../routing/localizedRouter'
import { ArrowUpRight, ChevronDown, Phone, Mail, MapPin, Clock } from 'lucide-react'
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
  ['Blog', '/blog'],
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
    const closeOnOutsideClick = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false)
    }
    const closeOnEscape = (e) => {
      if (e.key !== 'Escape') return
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
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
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
          onClick={() => setOpen((c) => !c)}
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
  const { siteName, tagline, services = [] } = useSiteSettings()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header className={`harvest-header ${scrolled ? 'harvest-header-scrolled' : ''}`}>
      {/* ── Top utility bar ── */}
      <div className="harvest-topbar">
        <div className="container-premium harvest-topbar-inner">
          <div className="harvest-topbar-left">
            <span className="harvest-topbar-item">
              <Clock size={12} aria-hidden="true" />
              <T>Mon – Sat: 8am – 6pm</T>
            </span>
            <span className="harvest-topbar-item">
              <MapPin size={12} aria-hidden="true" />
              <T>Pakistan</T>
            </span>
          </div>
          <div className="harvest-topbar-right">
            <a href="tel:+92300000000" className="harvest-topbar-item harvest-topbar-link">
              <Phone size={12} aria-hidden="true" />
              <span>+92 300 000 0000</span>
            </a>
            <a href="mailto:info@example.com" className="harvest-topbar-item harvest-topbar-link">
              <Mail size={12} aria-hidden="true" />
              <span>info@example.com</span>
            </a>
            <LanguageSwitch />
          </div>
        </div>
      </div>

      {/* ── Main nav bar ── */}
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
          <Link to="/quote" className="harvest-nav-cta-outline hidden lg:inline-flex">
            <T>Get Quote</T>
          </Link>
          <Link to="/contact" className="harvest-nav-cta hidden sm:inline-flex">
            <T>Contact Us</T>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Navbar
