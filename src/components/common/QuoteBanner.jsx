import { T } from '../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { FaQuoteLeft } from 'react-icons/fa'

/**
 * Reusable agricultural quote banner.
 * A lightweight, on-brand accent line used to break up text-heavy or
 * empty sections. Two visual variants keep it readable on light and
 * dark backgrounds.
 */
const QuoteBanner = memo(({ quote, author, light = false, className = '' }) => {
  if (!quote) return null

  return (
    <motion.figure
      dir="rtl"
      lang="ur"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6 }}
      className={`flex flex-col items-center text-center max-w-2xl mx-auto ${className}`}
    >
      <FaQuoteLeft className={`w-6 h-6 mb-2 ${light ? 'text-gold-300' : 'text-gold'}`} />
      <blockquote
        className={`font-urdu text-xl sm:text-2xl md:text-3xl font-medium leading-loose ${
          light ? 'text-white' : 'text-primary'
        }`}
      >
        <T>{quote}</T>
      </blockquote>
      {author && (
        <figcaption
          className={`mt-4 font-urdu text-sm sm:text-base font-semibold ${
            light ? 'text-gold-300' : 'text-gold'
          }`}
        >
          <T>{author}</T>
        </figcaption>
      )}
    </motion.figure>
  )
})

QuoteBanner.displayName = 'QuoteBanner'

export default QuoteBanner
