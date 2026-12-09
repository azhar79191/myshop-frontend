import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import ServiceCard from '../../../components/cards/ServiceCard'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { getServiceEntries } from '../../../utils/servicePages'
const ServicesGrid = memo(() => {
  const { services } = useSiteSettings()
  const entries = getServiceEntries(services)
  return (
    <section className="section-padding bg-cream">
      <div className="container-premium">
        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          className="text-center mb-12 sm:mb-14"
        >
          <p className="farm-eyebrow justify-center">
            <T>How We Help</T>
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-forest mb-4">
            <T>Everything Your Farm Needs, </T>
            <span className="text-gold">
              <T>Under One Roof</T>
            </span>
          </h2>
          <p className="text-primary-500 text-base sm:text-lg max-w-2xl mx-auto font-sans">
            <T>
              Practical, on-ground support built around real farming challenges — so you spend less
              time guessing and more time growing.
            </T>
          </p>
        </motion.div>

        <div className="services-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <T>
            {entries.map(({ service, slug }, index) => (
              <ServiceCard key={slug} service={service} slug={slug} index={index} />
            ))}
          </T>
        </div>
      </div>
    </section>
  )
})
ServicesGrid.displayName = 'ServicesGrid'
export default ServicesGrid
