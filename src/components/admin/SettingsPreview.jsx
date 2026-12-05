import LogoImage from '../ui/LogoImage'
import { siteStat } from '../../utils/siteContent'
import { Localized } from '../../i18n/Language'
import { T } from '../../i18n/Language'
import { Eye, MapPin, Phone } from 'lucide-react'
import { foregroundFor, normalizeHex } from '../../utils/themeContrast'
import { getServiceIcon } from '../../data/serviceIcons'

const SettingsPreview = ({ settings, logo }) => {
  const primary = normalizeHex(settings.theme.primary)
  const accent = normalizeHex(settings.theme.accent, '#e9a825')
  return (
    <Localized
      as="section"
      className="overflow-hidden rounded-2xl border border-primary-700 bg-white shadow-sm"
      aria-label="Live website preview"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary-700 px-5 py-4">
        <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <Eye size={16} />
          <T> Live preview</T>
        </h2>
        <span className="text-xs text-primary-300">
          <T>Draft · changes are not published</T>
        </span>
      </div>
      <div className="p-4 sm:p-6">
        <div className="overflow-hidden rounded-xl border border-[#e6e2d8]">
          <div className="flex items-center gap-3 bg-white px-5 py-4" style={{ color: primary }}>
            <LogoImage src={logo} label="Draft business logo" />
            <div className="min-w-0">
              <p className="break-words font-bold">
                <T>{settings.siteName || 'Your business name'}</T>
              </p>
              <p className="text-xs text-[#5c6b60]">
                <T>{settings.tagline}</T>
              </p>
            </div>
          </div>
          <div
            className="space-y-4 px-5 py-8 sm:px-8"
            style={{ backgroundColor: primary, color: foregroundFor(primary) }}
          >
            <p className="text-xs font-semibold uppercase tracking-widest">
              <T>Grow with confidence</T>
            </p>
            <h3 className="max-w-xl break-words font-display text-2xl font-bold sm:text-3xl">
              <T>{settings.homeContent.headline || 'Your homepage headline'}</T>
            </h3>
            <p className="max-w-xl whitespace-pre-line text-sm leading-relaxed">
              <T>{settings.homeContent.subheading}</T>
            </p>
            <span
              className="inline-flex rounded-lg px-4 py-2 text-sm font-semibold"
              style={{ backgroundColor: accent, color: foregroundFor(accent) }}
            >
              <T>Explore products</T>
            </span>
            <div className="grid grid-cols-3 gap-3 border-t border-current/20 pt-4 text-center">
              {[
                [siteStat(settings, 0), 'Years experience'],
                [siteStat(settings, 1), 'Happy farmers'],
                [siteStat(settings, 2), 'Products'],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="break-words text-lg font-bold">
                    <T>{value}</T>
                  </p>
                  <p className="text-xs">
                    <T>{label}</T>
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-3 bg-[#f7f8f2] p-5 sm:grid-cols-3">
            {settings.services.slice(0, 3).map((service, index) => {
              const Icon = getServiceIcon(service.icon)
              return (
                <div key={index} className="space-y-2 rounded-xl bg-white p-4 text-[#17251c]">
                  <Icon size={24} style={{ color: primary }} />
                  <h4 className="break-words text-sm font-bold">
                    <T>{service.title || 'Service title'}</T>
                  </h4>
                  <p className="break-words text-xs leading-relaxed text-[#5c6b60]">
                    <T>{service.description}</T>
                  </p>
                </div>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-4 bg-white px-5 py-4 text-xs text-[#5c6b60]">
            <span className="inline-flex items-center gap-2">
              <Phone size={13} />
              <T>{settings.contact.phone || 'Your phone number'}</T>
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin size={13} />
              <T>{settings.contact.address || 'Your address'}</T>
            </span>
          </div>
        </div>
      </div>
    </Localized>
  )
}

export default SettingsPreview
