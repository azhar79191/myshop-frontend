import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { Link } from '../../../routing/localizedRouter'
import { motion } from 'framer-motion'
import { FaWhatsapp, FaArrowRight, FaPhone } from 'react-icons/fa'
import { FARMING_QUOTES } from '../../../utils/constants'
import { getWhatsAppLink } from '../../../utils/helpers'
import QuoteBanner from '../../../components/common/QuoteBanner'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
const ContactCTA = memo(() => {
  const { contact } = useSiteSettings()
  return (
    <section className="section-padding bg-cream">
      <div className="container-premium">
        <motion.div
          initial={{
            opacity: 0,
            y: 30,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          transition={{
            duration: 0.6,
          }}
          className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-forest via-leaf to-forest p-10 md:p-16 text-center"
        >
          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(rgb(var(--theme-accent-rgb) / 0.5) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--theme-accent-rgb) / 0.5) 1px, transparent 1px)`,
              backgroundSize: '50px 50px',
            }}
          />

          {/* Top gold accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-gold" />

          <div className="relative z-10">
            <p className="farm-eyebrow justify-center">
              <T>Ready to Get Started?</T>
            </p>

            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-5">
              <T>Boost Your </T>
              <span className="text-gold">
                <T>Crop Yield</T>
              </span>
              <T> Today</T>
            </h2>
            <p className="text-primary-500 text-lg max-w-2xl mx-auto mb-10 font-sans">
              <T>
                {
                  "\n              Tell us what you're growing and we'll recommend the right products, the right dose, and the right timing — free of charge. One message is all it takes.\n            "
                }
              </T>
            </p>

            <QuoteBanner
              quote={FARMING_QUOTES[0].text}
              author={FARMING_QUOTES[0].author}
              light
              className="mb-10"
            />

            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 px-7 py-4 bg-gold text-forest font-bold rounded-xl hover:bg-gold-400 transition-all duration-300 shadow-gold hover:-translate-y-0.5 font-sans"
              >
                <T>Get in Touch</T>
                <FaArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href={getWhatsAppLink(
                  contact.whatsapp,
                  'Hello, I would like to inquire about your products.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-4 border-2 border-white/20 text-white font-bold rounded-xl hover:border-gold hover:text-gold transition-all duration-300 hover:-translate-y-0.5 font-sans"
              >
                <FaWhatsapp className="w-5 h-5 text-green-400" />
                <T>WhatsApp Us</T>
              </a>
              <a
                href={`tel:${contact.phone}`}
                className="inline-flex items-center gap-2 px-7 py-4 border-2 border-white/20 text-white font-bold rounded-xl hover:border-gold hover:text-gold transition-all duration-300 hover:-translate-y-0.5 font-sans"
              >
                <FaPhone className="w-4 h-4" />
                <T>Call Now</T>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
})
ContactCTA.displayName = 'ContactCTA'
export default ContactCTA
