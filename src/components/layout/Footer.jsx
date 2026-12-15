import '../../styles/footer.css'
import { Localized } from '../../i18n/Language'
import { T, useLanguage } from '../../i18n/Language'
import { Link } from '../../routing/localizedRouter'
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaWhatsapp,
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaClock,
} from 'react-icons/fa'
import { ArrowUpRight } from 'lucide-react'
import { useBrands } from '../../hooks/useBrands'
import { contentText } from '../../utils/siteContent'
import BrandMark from '../ui/BrandMark'
import { getWhatsAppLink, getPhoneLink, getEmailLink } from '../../utils/helpers'
import { useSiteSettings } from '../../hooks/useSiteSettings'
const Footer = () => {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const { brands } = useBrands()
  const { siteName, tagline, contact, social, businessHours, categories } = settings
  const contactEmail = typeof contact.email === 'string' ? contact.email.trim() : ''
  const quickLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
    { name: 'Products', path: '/products' },
    { name: 'Services', path: '/services' },
    { name: 'Brands', path: '/brands' },
    { name: 'Media', path: '/media' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Blog', path: '/blog' },
    { name: 'Contact', path: '/contact' },
  ]
  const productLinks = (categories?.products || []).map((name) => ({
    name,
    path: `/products?category=${encodeURIComponent(name)}`,
  }))
  const brandLinks = brands.slice(0, 4).map((brand) => ({
    name: brand.name,
    path: `/products?brand=${encodeURIComponent(brand.name)}`,
  }))
  return (
    <footer className="site-footer relative overflow-hidden bg-primary text-white">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at top left, rgb(var(--theme-accent-rgb) / 0.18), transparent 30%), radial-gradient(circle at bottom right, rgb(var(--theme-primary-rgb) / 0.18), transparent 20%)',
        }}
      />
      <div className="absolute left-0 right-0 top-0 h-1 bg-gold" />

      <div className="container-premium relative z-10 footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-brand-heading mb-5 flex items-start gap-3 group">
              <BrandMark size={44} />
              <div className="footer-links">
                <h3 className="footer-business-name font-black text-gold-200">
                  <T>{siteName}</T>
                </h3>
                <p className="footer-tagline text-xs font-semibold text-[#dfece5]">
                  <T>{tagline}</T>
                </p>
              </div>
            </div>

            <p className="footer-description mb-5 text-sm text-primary-800">
              {contentText(settings.aboutContent.footerDescription, locale, settings)}
            </p>

            <div className="footer-socials flex items-center gap-2.5">
              <Localized
                as="a"
                href={social.facebook}
                target="_blank"
                rel="me noopener noreferrer"
                aria-label="Visit our Facebook page"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:-translate-y-0.5"
              >
                <FaFacebook className="h-4 w-4" />
              </Localized>
              <Localized
                as="a"
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our Instagram page"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:-translate-y-0.5"
              >
                <FaInstagram className="h-4 w-4" />
              </Localized>
              <Localized
                as="a"
                href={social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our YouTube channel"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:-translate-y-0.5"
              >
                <FaYoutube className="h-4 w-4" />
              </Localized>
            </div>
          </div>

          <div className="footer-links">
            <h4 className="mb-4 text-lg font-bold text-gold-200">
              <T>Quick Links</T>
            </h4>
            <ul className="footer-link-list footer-quick-list">
              <T>
                {quickLinks.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="footer-link">
                      <ArrowUpRight size={14} aria-hidden="true" />
                      <span className="footer-link-label">
                        <T>{link.name}</T>
                      </span>
                    </Link>
                  </li>
                ))}
              </T>
            </ul>
          </div>

          <div className="footer-links">
            <h4 className="mb-4 text-lg font-bold text-gold-200">
              <T>Our Products</T>
            </h4>
            <ul className="footer-link-list footer-product-list">
              <T>
                {productLinks.map((link) => (
                  <li key={link.name}>
                    <Link to={link.path} className="footer-link">
                      <ArrowUpRight size={14} aria-hidden="true" />
                      <span className="footer-link-label">
                        <T>{link.name}</T>
                      </span>
                    </Link>
                  </li>
                ))}
              </T>
            </ul>
          </div>

          <div className="footer-links footer-brands">
            <h4 className="mb-4 text-lg font-bold text-gold-200">
              <T>Brands</T>
            </h4>
            <ul className="footer-brand-list">
              <T>
                {brandLinks.map((link) => (
                  <li key={link.name}>
                    <Link to={link.path} className="footer-link">
                      <ArrowUpRight size={13} aria-hidden="true" />
                      <span className="footer-link-label">
                        <T>{link.name}</T>
                      </span>
                    </Link>
                  </li>
                ))}
              </T>
            </ul>
          </div>

          <div className="footer-contact">
            <h4 className="mb-4 text-lg font-bold text-gold-200">
              <T>Contact</T>
            </h4>
            <ul className="footer-contact-list">
              <li>
                <a
                  href={getPhoneLink(contact.phone)}
                  className="flex items-start gap-2.5 text-sm text-primary-800 transition hover:text-gold-200"
                >
                  <FaPhone className="mt-0.5 h-4 w-4 text-gold-200" />
                  <bdi dir="ltr">{contact.phone}</bdi>
                </a>
              </li>
              <li>
                <a
                  href={getWhatsAppLink(contact.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 text-sm text-primary-800 transition hover:text-gold-200"
                >
                  <FaWhatsapp className="mt-0.5 h-4 w-4 text-gold-200" />
                  <bdi dir="ltr">{`+${contact.whatsapp.replace(/[^0-9]/g, '')}`}</bdi>
                </a>
              </li>
              {contactEmail && (
                <li>
                  <a
                    href={getEmailLink(contactEmail)}
                    className="flex items-start gap-2.5 text-sm text-primary-800 transition hover:text-gold-200"
                  >
                    <FaEnvelope className="mt-0.5 h-4 w-4 text-gold-200" />
                    <bdi dir="ltr" className="footer-email">
                      {contactEmail}
                    </bdi>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={contact.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 text-sm text-primary-800 transition hover:text-gold-200"
                >
                  <FaMapMarkerAlt className="mt-0.5 h-4 w-4 text-gold-200" />
                  <span>
                    <T>{contact.address}</T>
                  </span>
                </a>
              </li>
            </ul>

            <details className="footer-hours">
              <summary className="flex items-center gap-2 text-xs font-semibold text-gold-200">
                <FaClock className="h-3.5 w-3.5" />
                <T>Hours</T>
              </summary>
              <ul className="space-y-1.5 text-xs text-primary-800">
                <T>
                  {businessHours.map((item) => (
                    <li key={item.day} className="footer-hours-row">
                      <span>
                        <T>{item.day}</T>
                      </span>
                      <bdi dir="auto" className="footer-hours-time text-gold-200">
                        <T>{item.hours}</T>
                      </bdi>
                    </li>
                  ))}
                </T>
              </ul>
            </details>
          </div>
        </div>
      </div>

      {settings.trust && (
        <div className="container-premium relative z-10 pb-5 text-sm text-primary-800">
          <p>
            {[settings.trust.legalName, settings.trust.registrationNumber, settings.trust.taxId]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p>
            <T>{settings.trust.serviceArea}</T>
          </p>
        </div>
      )}
      <div className="relative z-10 border-t border-white/10">
        <div className="container-premium footer-bottom">
          <p className="text-center text-xs text-primary-800 md:text-left md:text-sm">
            <T>© </T>
            <T>{new Date().getFullYear()}</T>
            <T> Bismillah Spray Center.</T>
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-5 gap-y-2 text-xs text-primary-800 md:text-sm">
            <Link to="/shipping-policy">
              <T>Delivery &amp; Collection</T>
            </Link>
            <Link to="/returns-policy">
              <T>Returns &amp; Refunds</T>
            </Link>
            {settings.trust?.googleBusinessProfile && (
              <a
                href={settings.trust.googleBusinessProfile}
                rel="me noopener noreferrer"
                target="_blank"
              >
                <T>Find us on Google</T>
              </a>
            )}
            <Link to="/privacy-policy" className="transition hover:text-gold-200">
              <T>Privacy Policy</T>
            </Link>
            <Link to="/terms-and-conditions" className="transition hover:text-gold-200">
              <T>Terms of Service</T>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
export default Footer
