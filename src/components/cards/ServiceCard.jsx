import { T } from '../../i18n/Language'
import { Link } from '../../routing/localizedRouter'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { getServiceIcon } from '../../data/serviceIcons'
const ServiceCard = ({ service, index = 0 }) => {
  const getIcon = (iconName) => {
    const IconComponent = getServiceIcon(iconName)
    return <IconComponent className="w-7 h-7 md:w-8 md:h-8" />
  }
  return (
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
        duration: 0.5,
        delay: Math.min(index % 6, 5) * 0.075,
      }}
      className="harvest-service group"
    >
      <div className="harvest-service-icon">
        <T>{getIcon(service.icon)}</T>
      </div>

      <h3 className="mb-3 text-xl font-black text-primary transition-colors group-hover:text-primary">
        <T>{service.title}</T>
      </h3>

      <p className="text-sm leading-7 text-primary-500 md:text-base">
        <T>{service.description}</T>
      </p>
      <Link
        className="service-book-link"
        to={`/services?service=${encodeURIComponent(service.title)}#book-service`}
      >
        <T>Book a field service</T>
        <ArrowUpRight size={18} />
      </Link>
    </motion.div>
  )
}
export default ServiceCard
