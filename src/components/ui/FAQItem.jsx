import { T } from '../../i18n/Language'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaChevronDown } from 'react-icons/fa'

const FAQItem = ({ faq, index = 0, dark = false }) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.07, 0.35) }}
      className={`rounded-2xl overflow-hidden border transition-all duration-300 ${
        dark
          ? isOpen
            ? 'bg-white/10 border-gold/30'
            : 'bg-white/5 border-white/10 hover:border-white/20'
          : isOpen
            ? 'bg-white border-gold/40 shadow-gold'
            : 'bg-white border-primary-700 shadow-card hover:border-gold/20'
      }`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={isOpen}
      >
        {/* Number badge */}
        <span
          className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-colors duration-300 font-sans ${
            isOpen
              ? 'bg-gold text-forest'
              : dark
                ? 'bg-white/10 text-primary-500'
                : 'bg-primary-800 text-primary-300'
          }`}
        >
          {String(index + 1).padStart(2, '0')}
        </span>

        <h3
          className={`flex-1 font-semibold text-sm md:text-base transition-colors duration-200 font-sans ${
            isOpen ? 'text-gold' : dark ? 'text-white' : 'text-forest'
          }`}
        >
          <T>{faq.question}</T>
        </h3>

        <FaChevronDown
          className={`flex-shrink-0 w-4 h-4 transition-all duration-300 ${
            isOpen ? 'rotate-180 text-gold' : dark ? 'text-primary-500' : 'text-primary-300'
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <p
              className={`px-5 pb-5 pl-[3.25rem] text-sm leading-relaxed font-sans ${
                dark ? 'text-primary-500' : 'text-primary-300'
              }`}
            >
              <T>{faq.answer}</T>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default FAQItem
