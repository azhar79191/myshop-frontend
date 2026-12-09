import { ArrowUpRight, MessageCircle } from 'lucide-react'
import PageHeader from '../../../components/layout/PageHeader'
import { T, useLanguage } from '../../../i18n/Language'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { getWhatsAppLink } from '../../../utils/helpers'
import { whatsappMessage } from '../../../utils/whatsappMessage'
import { getServiceEntries } from '../../../utils/servicePages'

export default function ServicesHero() {
  const settings = useSiteSettings()
  const { contact, services } = settings
  const serviceEntries = getServiceEntries(services)
  const { locale } = useLanguage()
  return (
    <PageHeader
      path="/services"
      imageKey="services"
      breadcrumb="Services"
      eyebrow={<T>Expert Agricultural Services</T>}
    >
      <div className="page-header-chips mb-5">
        {serviceEntries.slice(0, 6).map(({ service, slug }) => (
          <span key={slug}>
            <T>{service.title}</T>
          </span>
        ))}
      </div>
      <a
        href={getWhatsAppLink(
          contact.whatsapp,
          whatsappMessage({ settings, pathname: '/services', locale }),
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="site-action site-action-accent"
      >
        <MessageCircle size={18} aria-hidden="true" />
        <T>Book a Consultation</T>
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </PageHeader>
  )
}
