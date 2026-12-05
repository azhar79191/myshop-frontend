import { Localized } from '../../../i18n/Language'
import { memo } from 'react'
import { useSiteSettings } from '../../../hooks/useSiteSettings'

/**
 * Contact Map Component
 * Google Maps embed. Falls back to a coordinate-based keyless embed so the map
 * always renders even if VITE_GOOGLE_MAPS_EMBED is unset.
 */
const ContactMap = memo(() => {
  const { contact } = useSiteSettings()
  const mapSrc =
    contact.googleMapsEmbed ||
    `https://www.google.com/maps?q=${encodeURIComponent(Number.isFinite(contact.latitude) && Number.isFinite(contact.longitude) ? `${contact.latitude},${contact.longitude}` : contact.address)}&z=15&output=embed`

  return (
    <section className="h-[400px] bg-primary-800">
      <Localized
        as="iframe"
        src={mapSrc}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen=""
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title={contact.address}
      />
    </section>
  )
})

ContactMap.displayName = 'ContactMap'

export default ContactMap
