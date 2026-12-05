import { Localized } from '../../i18n/Language'
import { motion } from 'framer-motion'

/**
 * Reusable spinner component
 * Used for inline loading states
 */
const Spinner = ({ size = 'md', color = 'gold', label = 'Loading' }) => {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-4',
    xl: 'w-16 h-16 border-4',
  }

  const colors = {
    gold: 'border-gold border-t-transparent',
    white: 'border-white border-t-transparent',
    primary: 'border-primary border-t-transparent',
  }

  return (
    <Localized
      as={motion.div}
      role="status"
      aria-label={label}
      className={`${sizes[size]} ${colors[color]} rounded-full`}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    />
  )
}

export default Spinner
