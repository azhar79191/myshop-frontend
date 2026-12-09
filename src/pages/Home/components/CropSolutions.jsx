import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { Link } from '../../../routing/localizedRouter'
import { motion } from 'framer-motion'
import { FaArrowRight, FaWhatsapp } from 'react-icons/fa'
import { GiWheat } from 'react-icons/gi'
import { getWhatsAppLink } from '../../../utils/helpers'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
const cropAccents = [
  'bg-primary-800 text-primary',
  'bg-gold-100 text-primary',
  'bg-primary-800 text-primary',
  'bg-gold-100 text-primary',
]
const CropSolutions = memo(() => {
  const { contact, cropSolutions } = useSiteSettings()
  return (
    <section className="section-padding bg-cream">
      <div className="container-premium">
        <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <motion.div
            initial={{
              opacity: 0,
              x: -24,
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
          >
            <p className="farm-eyebrow">
              <T>Crop-specific help</T>
            </p>
            <h2 className="max-w-xl text-3xl font-bold leading-tight text-forest sm:text-4xl lg:text-5xl">
              <T>Start with your </T>
              <span className="text-gold">
                <T>crop</T>
              </span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-8 text-primary-500">
              <T>
                Tell us what you are growing and what you are seeing in the field. We will help you
                choose the right product, dose, and timing for your season.
              </T>
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#crop-help" className="harvest-button">
                <T>Get crop advice</T>
                <FaArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={getWhatsAppLink(contact.whatsapp, 'Hello, I need crop advice. My crop is: ')}
                target="_blank"
                rel="noopener noreferrer"
                className="harvest-button harvest-button-outline"
              >
                <FaWhatsapp className="h-4 w-4" />
                <T>Ask on WhatsApp</T>
              </a>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <T>
              {cropSolutions.map((crop, index) => (
                <motion.article
                  key={crop.name}
                  initial={{
                    opacity: 0,
                    y: 18,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: true,
                  }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.08,
                  }}
                  className="group rounded-2xl border border-primary-700 bg-white p-5 shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <div
                    className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${cropAccents[index % cropAccents.length]}`}
                  >
                    <GiWheat className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-primary">
                    <T>{crop.name}</T>
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-primary-500">
                    <T>{crop.description}</T>
                  </p>
                  <Link
                    to={`/products?crop=${encodeURIComponent(crop.name)}`}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-gold-700 transition group-hover:gap-3"
                  >
                    <T>View solutions</T>
                    <FaArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </motion.article>
              ))}
            </T>
          </div>
        </div>
      </div>
    </section>
  )
})
CropSolutions.displayName = 'CropSolutions'
export default CropSolutions
