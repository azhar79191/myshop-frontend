import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { FaClock, FaPhone, FaWhatsapp, FaMapMarkerAlt, FaCheckCircle } from 'react-icons/fa'
import { getWhatsAppLink, getPhoneLink } from '../../../utils/helpers'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
const WorkingHours = memo(() => {
  const { contact, businessHours } = useSiteSettings()
  return (
    <section className="section-padding bg-cream">
      <div className="container-premium">
        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          {/* Left - Hours */}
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
            className="relative rounded-2xl overflow-hidden bg-primary p-8 md:p-10"
          >
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gold/10 border border-gold/20 rounded-xl flex items-center justify-center">
                  <FaClock className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-2xl">
                    <T>Business Hours</T>
                  </h2>
                  <p className="text-primary-500 text-sm font-sans">
                    <T>{"We're here to serve you"}</T>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <T>
                  {businessHours.map((item, i) => (
                    <motion.div
                      key={item.day}
                      initial={{
                        opacity: 0,
                        x: -20,
                      }}
                      whileInView={{
                        opacity: 1,
                        x: 0,
                      }}
                      viewport={{
                        once: true,
                      }}
                      transition={{
                        delay: i * 0.08,
                      }}
                      className="business-hours-row grid items-center bg-white/[0.08] border border-white/10 rounded-xl px-5 py-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <FaCheckCircle className="w-4 h-4 text-gold flex-shrink-0" />
                        <span className="text-white font-medium text-sm font-sans">
                          <T>{item.day}</T>
                        </span>
                      </div>
                      <bdi dir="auto" className="text-gold font-semibold text-sm font-sans">
                        <T>{item.hours}</T>
                      </bdi>
                    </motion.div>
                  ))}
                </T>
              </div>

              <div className="mt-6 p-4 bg-gold/10 border border-gold/20 rounded-xl">
                <p className="text-gold text-sm font-semibold font-sans">
                  <T>{contact.address}</T>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right - Quick Contact */}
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
            className="bg-white rounded-2xl p-8 md:p-10 shadow-card-hover border border-primary-700"
          >
            <h3 className="text-forest font-bold text-2xl mb-2">
              <T>Quick Contact</T>
            </h3>
            <p className="text-primary-300 text-sm mb-8 font-sans">
              <T>Reach us through any of these channels</T>
            </p>

            <div className="space-y-4">
              <a
                href={getPhoneLink(contact.phone)}
                className="group flex items-center gap-3 sm:gap-4 p-4 bg-cream rounded-2xl border border-primary-700 hover:border-gold/40 hover:shadow-gold transition-all duration-300"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center group-hover:bg-gold transition-colors duration-300">
                  <FaPhone className="w-5 h-5 text-gold group-hover:text-forest transition-colors" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-primary-300 text-xs mb-0.5 font-sans">
                    <T>Phone Call</T>
                  </p>
                  <p className="text-forest font-bold break-words leading-tight font-sans">
                    <bdi dir="ltr">{contact.phone}</bdi>
                  </p>
                </div>
              </a>

              <a
                href={getWhatsAppLink(contact.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 sm:gap-4 p-4 bg-cream rounded-2xl border border-primary-700 hover:border-green-300 hover:shadow-md transition-all duration-300"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-500 transition-colors duration-300">
                  <FaWhatsapp className="w-5 h-5 text-green-600 group-hover:text-white transition-colors" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-primary-300 text-xs mb-0.5 font-sans">
                    <T>WhatsApp</T>
                  </p>
                  <p className="text-forest font-bold break-words leading-tight font-sans">
                    <bdi dir="ltr">{`+${contact.whatsapp.replace(/[^0-9]/g, '')}`}</bdi>
                  </p>
                </div>
              </a>

              <a
                href={contact.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 sm:gap-4 p-4 bg-cream rounded-2xl border border-primary-700 hover:border-gold/40 hover:shadow-gold transition-all duration-300"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center group-hover:bg-gold transition-colors duration-300">
                  <FaMapMarkerAlt className="w-5 h-5 text-gold group-hover:text-forest transition-colors" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-primary-300 text-xs mb-0.5 font-sans">
                    <T>Location</T>
                  </p>
                  <p className="text-forest font-bold text-sm break-words leading-tight font-sans">
                    <T>{contact.address}</T>
                  </p>
                </div>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
})
WorkingHours.displayName = 'WorkingHours'
export default WorkingHours
