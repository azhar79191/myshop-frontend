import BrandMark from '../ui/BrandMark'
import { Localized } from '../../i18n/Language'
import { LanguageSwitch, T } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from '../../routing/localizedRouter'
import { ArrowUpRight, ChevronDown, ChevronRight, Menu, X } from 'lucide-react'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { getServiceEntries, groupServiceEntries } from '../../utils/servicePages'
import { getServiceIcon } from '../../data/serviceIcons'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import '../../styles/serviceNavigation.css'

const links = [
  ['Home', '/'],
  ['About', '/about'],
  ['Products', '/products'],
  ['Services', '/services'],
  ['Brands', '/brands'],
  ['Blog', '/blog'],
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

/* ── Mobile drawer ── */
const MobileServicesAccordion = ({ services, pathname, onClose }) => {
  const [open, setOpen] = useState(false)
  const groups = groupServiceEntries(getServiceEntries(services))

  return (
    <div className="mobile-drawer-accordion">
      <div className="mobile-drawer-accordion-trigger">
        <Link
          to="/services"
          className={`mobile-drawer-link${pathname.includes('/services') ? ' is-active' : ''}`}
          onClick={onClose}
        >
          <T>Services</T>
        </Link>
        {groups.length > 0 && (
          <button
            type="button"
            className="mobile-drawer-accordion-toggle"
            aria-expanded={open}
            onClick={() => setOpen((c) => !c)}
            aria-label="Toggle services submenu"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {open && groups.length > 0 && (
        <div className="mobile-drawer-submenu">
          {groups.map(({ category, services: groupServices }) =>
            groupServices.map(({ service, slug }) => {
              const Icon = getServiceIcon(service.icon)
              return (
                <Link
                  key={slug}
                  to={`/services/${slug}`}
                  className="mobile-drawer-sublink"
                  onClick={onClose}
                >
                  <span className="mobile-drawer-sublink-icon">
                    <Icon size={14} aria-hidden="true" />
                  </span>
                  <T>{service.title}</T>
                </Link>
              )
            }),
          )}
        </div>
      )}
    </div>
  )
}

const MobileDrawer = ({ open, onClose, services, pathname, siteName }) => {
  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      {/* Overlay */}
      <div
        className={`mobile-drawer-overlay${open ? ' is-open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />
      {/* Drawer panel */}
      <div
        className={`mobile-drawer${open ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <div className="mobile-drawer-header">
          <span className="mobile-drawer-title">
            <T>{siteName}</T>
          </span>
          <Localized
            as="button"
            type="button"
            className="mobile-drawer-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={22} aria-hidden="true" />
          </Localized>
        </div>

        <nav className="mobile-drawer-nav" aria-label="Mobile navigation">
          {links.map(([label, path]) =>
            path === '/services' ? (
              <MobileServicesAccordion
                key={path}
                services={services}
                pathname={pathname}
                onClose={onClose}
              />
            ) : (
              <Link
                key={path}
                to={path}
                className={`mobile-drawer-link${
                  (path === '/' ? pathname === '/' : pathname.startsWith(path)) ? ' is-active' : ''
                }`}
                aria-current={
                  (path === '/' ? pathname === '/' : pathname.startsWith(path))
                    ? 'page'
                    : undefined
                }
                onClick={onClose}
              >
                <T>{label}</T>
              </Link>
            ),
          )}
          <Link to="/contact" className="mobile-drawer-cta" onClick={onClose}>
            <T>Contact Us</T>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </nav>

        <div className="mobile-drawer-footer">
          <LanguageSwitch />
        </div>
      </div>
    </>
  )
}

const Navbar = () => {
  const { siteName, tagline, services = [] } = useSiteSettings()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  return (
    <>
      <header className={`harvest-header ${scrolled ? 'harvest-header-scrolled' : ''}`}>
        <div className="container-premium harvest-nav">
          {/* Brand */}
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

          {/* Desktop nav */}
          <Localized
            as="nav"
            aria-label="Main navigation"
            className="harvest-desktop-links"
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

          {/* Desktop actions */}
          <div className="harvest-nav-actions">
            <LanguageSwitch />
            <Link to="/contact" className="harvest-nav-cta">
              <T>Contact Us</T>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile hamburger */}
          <Localized
            as="button"
            type="button"
            className="harvest-hamburger"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </Localized>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        services={services}
        pathname={pathname}
        siteName={siteName}
      />
    </>
  )
}

export default Navbar
