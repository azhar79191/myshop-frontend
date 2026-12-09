import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { Link } from '../../../routing/localizedRouter'
import { motion } from 'framer-motion'
import { FaArrowRight } from 'react-icons/fa'
import ServiceCard from '../../../components/cards/ServiceCard'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { getServiceEntries } from '../../../utils/servicePages'
const ServicesPreview = memo(() => {
  const { services } = useSiteSettings()
  const entries = getServiceEntries(services).slice(0, 6)
  return (
    <section className="section-padding bg-wheat">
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
          className="text-center mb-14"
        >
          <p className="farm-eyebrow justify-center">
            <T>Beyond the Counter</T>
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-forest mb-4">
            <T>{"\n            We Don't Just Sell — "}</T>
            <span className="text-gold">
              <T>We Advise</T>
            </span>
          </h2>
          <p className="text-primary-500 text-lg max-w-xl mx-auto font-sans">
            <T>
              From diagnosing a pest in your field to planning a full season, our team stands with
              you at every stage of the crop.
            </T>
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <T>
            {entries.map(({ service, slug }, index) => (
              <ServiceCard key={slug} service={service} slug={slug} index={index} />
            ))}
          </T>
        </div>

        <div className="text-center mt-12">
          <Link to="/services" className="btn-primary">
            <T>All Services</T>
            <FaArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
})
ServicesPreview.displayName = 'ServicesPreview'
export default ServicesPreview
