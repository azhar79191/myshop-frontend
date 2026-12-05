import { T, useLanguage } from '../../i18n/Language'
import { FaWhatsapp } from 'react-icons/fa'
import { ArrowUpRight } from 'lucide-react'
import { getWhatsAppLink } from '../../utils/helpers'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { useLocation } from '../../routing/localizedRouter'
import { whatsappMessage } from '../../utils/whatsappMessage'
export default function WhatsAppButton({ onSelect }) {
  const settings = useSiteSettings()
  const { locale, t } = useLanguage()
  const { pathname } = useLocation()
  return (
    <a
      href={getWhatsAppLink(
        settings.contact.whatsapp,
        whatsappMessage({ settings, pathname, locale }),
      )}
      onClick={onSelect}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('Contact us on WhatsApp')}
      className="contact-choice contact-choice-whatsapp"
    >
      <span className="contact-choice-icon">
        <FaWhatsapp aria-hidden="true" />
      </span>
      <span className="contact-choice-copy">
        <strong>
          <T>WhatsApp</T>
        </strong>
        <span>
          <T>Chat with our team</T>
        </span>
      </span>
      <ArrowUpRight className="contact-choice-arrow" aria-hidden="true" />
    </a>
  )
}
