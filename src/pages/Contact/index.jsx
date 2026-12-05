import { T, useLanguage } from '../../i18n/Language'
import { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import SEO from '../../components/common/SEO'
import OrderingInfo from '../../components/common/OrderingInfo'
import ContactForm from '../../components/forms/ContactForm'
import Spinner from '../../components/loaders/Spinner'
import QuoteBanner from '../../components/common/QuoteBanner'
import {
  FaEnvelope,
  FaPhone,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaRegClock,
  FaSeedling,
  FaLeaf,
  FaArrowRight,
} from 'react-icons/fa'
import { FARMING_QUOTES } from '../../utils/constants'
import { getWhatsAppLink, getPhoneLink, getEmailLink } from '../../utils/helpers'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { whatsappMessage } from '../../utils/whatsappMessage'

// Eager load above-the-fold
import ContactHero from './components/ContactHero'

// Lazy load map (below the fold)
const ContactMap = lazy(() => import('./components/ContactMap'))
const Contact = () => {
  const settings = useSiteSettings()
  const { contact, businessHours } = settings
  const { locale } = useLanguage()
  const contactChannels = [
    {
      label: 'WhatsApp',
      value: contact.whatsapp,
      href: getWhatsAppLink(contact.whatsapp, whatsappMessage({ settings, pathname: '/contact', locale })),
      external: true,
      icon: FaWhatsapp,
      accent: 'green',
    },
    {
      label: 'Call Us',
      value: contact.phone,
      href: getPhoneLink(contact.phone),
      external: false,
      icon: FaPhone,
      accent: 'gold',
    },
    {
      label: 'Email Us',
      value: contact.email,
      href: getEmailLink(contact.email),
      external: false,
      icon: FaEnvelope,
      accent: 'gold',
    },
  ]
  return (
    <>
      <SEO />

      {/* Hero */}
      <ContactHero />

      {/* Contact Section */}
      <section className="section-padding bg-forest relative overflow-hidden">
        <div className="container-premium relative z-10">
          {/* Two-column layout: redesigned left content + existing form (right) */}
          <div className="contact-layout grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 lg:gap-14 xl:gap-20 items-stretch">
            {/* Left - Redesigned content */}
            <motion.div
              initial={{
                opacity: 0,
                x: -30,
              }}
              whileInView={{
                opacity: 1,
                x: 0,
              }}
              viewport={{
                once: true,
              }}
              transition={{
                duration: 0.6,
              }}
              className="flex flex-col lg:pt-4"
            >
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 bg-gold/10 text-gold px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase mb-6 font-sans">
                <FaSeedling className="w-4 h-4" />
                <T>{"\n                Let's Talk About Your Spraying Needs\n              "}</T>
              </div>

              {/* Headline */}
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1] mb-6">
                <T>Ready to give your crops</T>
                <span className="block text-gold">
                  <T>the care they deserve?</T>
                </span>
              </h2>

              {/* Supporting copy */}
              <p className="text-primary-500 text-base md:text-lg leading-relaxed max-w-xl mb-10 font-sans">
                <T>
                  Whether you need professional crop spraying, pest identification, or the right
                  product for the season, our team is ready to help you find the solution that fits
                  your farm — and we reply fast.
                </T>
              </p>

              {/* Contact channels */}
              <div className="space-y-3 md:space-y-4">
                <T>
                  {contactChannels.map((channel) => (
                    <a
                      key={channel.label}
                      href={channel.href}
                      {...(channel.external
                        ? {
                            target: '_blank',
                            rel: 'noopener noreferrer',
                          }
                        : {})}
                      className="group/item flex items-center gap-4 p-4 rounded-2xl border border-white/10 bg-white/[0.06] hover:bg-white/10 hover:border-gold/20 hover:translate-x-1 transition-all duration-300"
                    >
                      <div
                        className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover/item:scale-105 ${channel.accent === 'green' ? 'bg-green-500/20 group-hover/item:bg-green-500' : 'bg-gold/20 group-hover/item:bg-gold'}`}
                      >
                        <channel.icon
                          className={`w-5 h-5 md:w-6 md:h-6 transition-all ${channel.accent === 'green' ? 'text-green-400 group-hover/item:text-white' : 'text-gold group-hover/item:text-primary'}`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-primary-500 text-xs md:text-sm uppercase tracking-wide font-sans">
                          <T>{channel.label}</T>
                        </p>
                        <p className="text-white font-bold text-base md:text-lg truncate font-sans">
                          <T>{channel.value}</T>
                        </p>
                      </div>
                      <FaArrowRight className="w-4 h-4 text-gold opacity-0 -translate-x-2 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all duration-300" />
                    </a>
                  ))}
                </T>
              </div>

              {/* Location + Hours */}
              <div className="mt-4 grid sm:grid-cols-2 gap-3 md:gap-4">
                <a
                  href={contact.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/loc flex items-start gap-3 p-4 rounded-2xl border border-gold/20 bg-gradient-to-br from-gold/[0.1] to-gold/[0.02] hover:border-gold/40 transition-all duration-300"
                >
                  <FaMapMarkerAlt className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-primary-500 text-xs uppercase tracking-wide font-semibold mb-1 font-sans">
                      <T>Visit Us</T>
                    </p>
                    <p className="text-white text-sm leading-relaxed font-sans">
                      <T>{contact.address}</T>
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3 p-4 rounded-2xl border border-white/5 bg-white/5">
                  <FaRegClock className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-primary-500 text-xs uppercase tracking-wide font-semibold mb-1 font-sans">
                      <T>Business Hours</T>
                    </p>
                    <T>
                      {businessHours.map((slot) => (
                        <p
                          key={slot.day}
                          className="text-primary-500 text-xs leading-relaxed font-sans"
                        >
                          <span className="text-white font-medium">
                            <T>{slot.day}</T>
                            <T>:</T>
                          </span>{' '}
                          <T>{slot.hours}</T>
                        </p>
                      ))}
                    </T>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right - Existing form (unchanged) */}
            <motion.div
              initial={{
                opacity: 0,
                x: 30,
              }}
              whileInView={{
                opacity: 1,
                x: 0,
              }}
              viewport={{
                once: true,
              }}
              transition={{
                duration: 0.6,
                delay: 0.2,
              }}
            >
              <ContactForm />
              <div className="mt-5">
                <OrderingInfo />
              </div>
              {/* Trust line + quote pushed to the bottom to align with the form's end */}
              <div className="pt-4">
                <div className="flex items-center gap-2 text-primary-500 text-sm font-sans">
                  <FaLeaf className="w-4 h-4 text-gold flex-shrink-0" />
                  <span>
                    <T>Trusted agricultural service — here to help you find the right solution.</T>
                  </span>
                </div>

                <QuoteBanner
                  quote={FARMING_QUOTES[5].text}
                  author={FARMING_QUOTES[5].author}
                  light
                  className="mt-8"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map - Lazy loaded */}
      <Suspense
        fallback={
          <div className="h-[400px] flex items-center justify-center bg-primary-800">
            <Spinner />
          </div>
        }
      >
        <ContactMap />
      </Suspense>
    </>
  )
}
export default Contact
