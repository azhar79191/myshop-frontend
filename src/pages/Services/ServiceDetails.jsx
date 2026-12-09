import { ArrowUpRight, CalendarDays, MessageCircle } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { Link } from '../../routing/localizedRouter'
import SEO from '../../components/common/SEO'
import PageHeader from '../../components/layout/PageHeader'
import ServiceCard from '../../components/cards/ServiceCard'
import NotFound from '../NotFound/NotFound'
import { T, useLanguage } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { getServiceEntries, serviceRequestPath } from '../../utils/servicePages'
import { getServiceIcon } from '../../data/serviceIcons'
import { getWhatsAppLink } from '../../utils/helpers'
import { whatsappMessage } from '../../utils/whatsappMessage'
import './serviceDetails.css'

const requestSteps = [
  'Choose the service you need',
  'Share your request and contact details',
  'Our team confirms the next steps',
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
      <PageHeader
        path="/services"
        imageKey="services"
        breadcrumb={service.title}
        eyebrow={<T>{entry.category}</T>}
        heading={service.title}
        description={description || details}
      >
        <div className="service-detail-actions">
          <Link to={serviceRequestPath(service.title)} className="service-detail-primary">
            <CalendarDays size={18} aria-hidden="true" />
            <T>Request this service</T>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="service-detail-secondary"
          >
            <MessageCircle size={18} aria-hidden="true" />
            <T>Ask us on WhatsApp</T>
          </a>
        </div>
      </PageHeader>

      {details && (
        <section className="service-detail-copy section-padding">
          <div className="container-premium service-detail-copy-inner">
            <div className="service-detail-copy-icon" aria-hidden="true">
              <Icon />
            </div>
            <div>
              <p className="farm-eyebrow">
                <T>Service details</T>
              </p>
              <h2>
                <T>{service.title}</T>
              </h2>
              <p>
                <T>{details}</T>
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="service-detail-next section-padding">
        <div className="container-premium service-detail-next-grid">
          <div className="service-detail-next-copy">
            <p className="farm-eyebrow">
              <T>Your next step</T>
            </p>
            <h2>
              <T>Getting started is straightforward</T>
            </h2>
            <p>
              <T>Tell us what you need and our team will confirm the service details with you.</T>
            </p>
            <Link to={serviceRequestPath(service.title)} className="service-detail-primary">
              <CalendarDays size={18} aria-hidden="true" />
              <T>Request this service</T>
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="service-detail-steps">
            {requestSteps.map((step, index) => (
              <div className="service-detail-step" key={step}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <p>
                  <T>{step}</T>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {relatedServices.length > 0 && (
        <section className="service-detail-related section-padding">
          <div className="container-premium">
            <div className="service-detail-related-heading">
              <div>
                <p className="farm-eyebrow">
                  <T>More ways we can help</T>
                </p>
                <h2>
                  <T>Related services</T>
                </h2>
              </div>
              <Link to="/services" className="harvest-mega-all-link">
                <T>Explore all services</T>
                <ArrowUpRight size={17} aria-hidden="true" />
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
