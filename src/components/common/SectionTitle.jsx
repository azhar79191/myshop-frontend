import { T } from '../../i18n/Language'
import { motion } from 'framer-motion'

const SectionTitle = ({ title, subtitle, centered = true, light = false, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6 }}
      className={`mb-12 ${centered ? 'text-center' : ''} ${className}`}
    >
      {/* Decorative line */}
      <div className={`flex items-center gap-3 mb-4 ${centered ? 'justify-center' : ''}`}>
        <div className="h-px w-12 bg-gradient-gold rounded-full" />
        <span
          className={`text-sm font-semibold tracking-widest uppercase font-sans ${light ? 'text-gold-300' : 'text-gold'}`}
        >
          <T>{subtitle}</T>
        </span>
        <div className="h-px w-12 bg-gradient-gold rounded-full" />
      </div>

      {/* Title */}
      <h2
        className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-tight ${light ? 'text-white' : 'text-forest'}`}
      >
        <T>{title}</T>
      </h2>
    </motion.div>
  )
}

export default SectionTitle
