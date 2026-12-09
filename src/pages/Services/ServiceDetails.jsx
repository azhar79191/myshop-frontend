import {
  ArrowUpRight,
  CalendarDays,
  MessageCircle,
  ChevronRight,
  Home,
  CheckCircle2,
  Clock,
  Users,
  Leaf,
} from 'lucide-react'
import { useParams } from 'react-router-dom'
import { Link } from '../../routing/localizedRouter'
import SEO from '../../components/common/SEO'
import ServiceCard from '../../components/cards/ServiceCard'
import NotFound from '../NotFound/NotFound'
import { T, useLanguage, Localized } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { getServiceEntries, serviceRequestPath } from '../../utils/servicePages'
import { getServiceIcon } from '../../data/serviceIcons'
import { getWhatsAppLink } from '../../utils/helpers'
import { whatsappMessage } from '../../utils/whatsappMessage'
import './serviceDetails.css'

const featureCards = [
  {
    icon: CheckCircle2,
    title: 'Verified expertise',
    desc: 'Every service is delivered by trained field specialists.',
  },
  {
    icon: Clock,
    title: 'Timely response',
    desc: 'We confirm your booking and arrive on the agreed date.',
  },
  {
    icon: Users,
    title: 'Farmer-first approach',
    desc: 'Advice and action tailored to your crop and conditions.',
  },
  {
    icon: Leaf,
    title: 'Sustainable methods',
    desc: 'Practices that protect your soil and long-term yield.',
  },
]

const steps = [
  {
    title: 'Choose your service',
    desc: 'Select the service that matches your current farm need.',
  },
  {
    title: 'Share your details',
    desc: 'Tell us your location, crop, and preferred date.',
  },
  {
    title: 'We confirm & arrive',
    desc: 'Our team reviews your request and confirms the visit.',
  },
]

export default function ServiceDetails() {
  const { slug } = useParams()
  const settings = useSiteSettings()
  const { services, contact } = settings
  const { locale } = useLanguage()
  const entries = getServiceEntries(services)
  const entry = entries.find((item) => item.slug === slug)

  if (!entry) return <NotFound />

  const { service } = entry
  const description = typeof service.description === 'string' ? service.description.trim() : ''
  const details = typeof service.details === 'string' ? service.details.trim() : ''
  const Icon = getServiceIcon(service.icon)
  const relatedServices = entries.filter((item) => item.slug !== entry.slug).slice(0, 3)
  const whatsappUrl = getWhatsAppLink(
    contact.whatsapp,
    whatsappMessage({ settings, pathname: `/services/${entry.slug}`, locale }),
  )

  return (
    <>
      <SEO
        title={`${service.title} | Agricultural Services`}
        description={description || details}
        keywords={`${service.title}, agricultural services, Minchinabad`}
      />

      {/* ── Hero ── */}
      <section className="sd-hero">
        <div className="container-premium">
          {/* breadcrumb */}
          <Localized as="nav" aria-label="Breadcrumb" className="sd-breadcrumb">
            <Link to="/">
              <Home size={13} aria-hidden="true" />
              <T>Home</T>
            </Link>
            <ChevronRight size={13} aria-hidden="true" />
            <Link to="/services">
              <T>Services</T>
            </Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">
              <T>{service.title}</T>
            </span>
          </Localized>

          <div className="sd-hero-inner">
            {/* left */}
            <div>
              <div className="sd-category">
                <span className="sd-category-dot" aria-hidden="true" />
                <T>{entry.category}</T>
              </div>

              <h1>
                <T>{service.title}</T>
              </h1>

              {(description || details) && (
                <p className="sd-hero-desc">
                  <T>{description || details}</T>
                </p>
              )}

              <div className="sd-hero-actions">
                <Link to={serviceRequestPath(service.title)} className="sd-btn-primary">
                  <CalendarDays size={17} aria-hidden="true" />
                  <T>Request this service</T>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sd-btn-ghost"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  <T>Ask on WhatsApp</T>
                </a>
              </div>
            </div>

            {/* right — icon panel */}
            <div className="sd-hero-panel" aria-hidden="true">
              <div className="sd-hero-icon-wrap">
                <Icon />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Details + Features ── */}
      {details && (
        <section className="sd-details section-padding">
          <div className="container-premium sd-details-inner">
            {/* left — copy */}
            <div>
              <p className="sd-details-eyebrow">
                <T>About this service</T>
              </p>
              <h2>
                <T>{service.title}</T>
              </h2>
              <p className="sd-details-body">
                <T>{details}</T>
              </p>
            </div>

            {/* right — feature cards */}
            <div className="sd-feature-list">
              {featureCards.map(({ icon: FIcon, title, desc }) => (
                <div className="sd-feature-card" key={title}>
                  <div className="sd-feature-icon" aria-hidden="true">
                    <FIcon size={16} />
                  </div>
                  <div>
                    <strong>
                      <T>{title}</T>
                    </strong>
                    <span>
                      <T>{desc}</T>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── How It Works ── */}
      <section className="sd-how section-padding">
        <div className="container-premium sd-how-inner">
          {/* left — copy + CTA */}
          <div>
            <p className="sd-how-eyebrow">
              <T>How it works</T>
            </p>
            <h2>
              <T>Getting started is straightforward</T>
            </h2>
            <p className="sd-how-desc">
              <T>Tell us what you need and our team will confirm the service details with you.</T>
            </p>
            <Link to={serviceRequestPath(service.title)} className="sd-btn-primary">
              <CalendarDays size={17} aria-hidden="true" />
              <T>Request this service</T>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {/* right — steps */}
          <div className="sd-steps">
            {steps.map((step, index) => (
              <div className="sd-step" key={step.title}>
                <div className="sd-step-num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <div className="sd-step-copy">
                  <strong>
                    <T>{step.title}</T>
                  </strong>
                  <span>
                    <T>{step.desc}</T>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Related Services ── */}
      {relatedServices.length > 0 && (
        <section className="sd-related section-padding">
          <div className="container-premium">
            <div className="sd-related-head">
              <div>
                <p className="sd-details-eyebrow">
                  <T>More ways we can help</T>
                </p>
                <h2>
                  <T>Related services</T>
                </h2>
              </div>
              <Link to="/services" className="sd-all-link">
                <T>Explore all services</T>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedServices.map(({ service: related, slug: relatedSlug }, index) => (
                <ServiceCard key={relatedSlug} service={related} slug={relatedSlug} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
