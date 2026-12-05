import { ArrowUpRight, MessageCircle } from 'lucide-react'
import PageHeader from '../../../components/layout/PageHeader'
import { T, useLanguage } from '../../../i18n/Language'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { getWhatsAppLink } from '../../../utils/helpers'
import { whatsappMessage } from '../../../utils/whatsappMessage'

const services = [
  'Crop Consultation',
  'Pest Identification',
  'Spray Services',
  'Soil Testing',
  'Seed Selection',
  'Equipment Repair',
]

export default function ServicesHero() {
  const settings = useSiteSettings()
  const { contact } = settings
  const { locale } = useLanguage()
  return (
    <PageHeader
      path="/services"
      imageKey="services"
      breadcrumb="Services"
      eyebrow={<T>Expert Agricultural Services</T>}
    >
      <div className="page-header-chips mb-5">
        {services.map((label) => (
          <span key={label}>
            <T>{label}</T>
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
