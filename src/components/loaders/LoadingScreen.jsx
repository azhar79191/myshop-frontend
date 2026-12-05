import { Localized } from '../../i18n/Language'
import { T } from '../../i18n/Language'
import { motion } from 'framer-motion'
import BrandMark from '../ui/BrandMark'
import { useSiteSettingsContext } from '../../contexts/DataContext'

/**
 * Full-screen loading component
 * Used during initial page load and lazy loading
 */
const LoadingScreen = ({
  label = 'Loading premium agricultural solutions...',
  compact = false,
}) => {
  const { themeReady } = useSiteSettingsContext()
  if (!themeReady)
    return (
      <Localized
        as="div"
        className="fixed inset-0 z-50 flex items-center justify-center bg-white"
        role="status"
        aria-label="Loading website settings"
      >
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-gray-200 border-t-gray-600 motion-reduce:animate-none" />
        <span className="sr-only">
          <T>Loading website settings</T>
        </span>
      </Localized>
    )
  const containerClasses = compact
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-forest/95 px-4 backdrop-blur-sm'
    : 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-forest px-4'

  const contentClasses = compact
    ? 'flex flex-col items-center text-center rounded-2xl border border-white/10 bg-forest/70 px-6 py-8 shadow-2xl'
    : 'flex flex-col items-center text-center'

  return (
    <Localized
      as="div"
      className={containerClasses}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className={contentClasses}
      >
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-[1.75rem] border-2 border-gold/30 border-t-gold"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          />
          <BrandMark />
        </div>

        <motion.h2
          className="text-gold text-lg sm:text-xl font-display font-bold tracking-wider"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <T>Bismillah Spray Center</T>
        </motion.h2>

        <motion.p
          className="text-primary-500 text-sm mt-2 font-sans"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          {label}
        </motion.p>

        <motion.div
          className="relative mt-5 h-1 w-44 overflow-hidden rounded-full bg-primary-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <motion.div
            className="absolute inset-y-0 w-16 rounded-full bg-gradient-to-r from-transparent via-gold to-transparent"
            animate={{ x: ['-4rem', '11rem'] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
    </Localized>
  )
}

export default LoadingScreen
