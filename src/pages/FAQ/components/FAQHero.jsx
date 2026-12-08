import { usePageImage } from '../../../hooks/usePageContent'
import { imageBackground } from '../../../utils/siteContent'
import { T, LocalizedInput } from '../../../i18n/Language'
import { memo } from 'react'
import { Link } from '../../../routing/localizedRouter'
import { motion } from 'framer-motion'
import { FaHome, FaChevronRight, FaQuestionCircle, FaSearch } from 'react-icons/fa'
const FAQHero = memo(({ searchQuery, setSearchQuery }) => {
  const image = usePageImage('faq')
  return (
    <section className="relative pt-32 pb-16 lg:pt-40 lg:pb-20 bg-forest overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: imageBackground(image.src),
          opacity: 0.1,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-forest/95 via-forest/80 to-leaf/90" />
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `linear-gradient(rgb(var(--theme-accent-rgb) / 0.5) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--theme-accent-rgb) / 0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="container-premium relative z-10 text-center">
        <motion.nav
          initial={{
            opacity: 0,
            y: -10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="flex items-center justify-center gap-2 text-sm text-white/75 mb-8 font-sans"
        >
          <Link to="/" className="hover:text-gold transition-colors flex items-center gap-1">
            <FaHome className="w-3.5 h-3.5" />
            <T> Home</T>
          </Link>
          <FaChevronRight className="w-3 h-3 text-primary-600" />
          <span className="text-gold font-medium">
            <T>FAQ</T>
          </span>
        </motion.nav>

        <motion.div
          initial={{
            opacity: 0,
            y: 30,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
            delay: 0.1,
          }}
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gold/10">
            <FaQuestionCircle className="w-7 h-7 text-gold" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-5 leading-tight">
            <T>Frequently Asked </T>
            <span className="text-gold">
              <T>Questions</T>
            </span>
          </h1>
          <p className="text-white/75 text-lg max-w-xl mx-auto leading-relaxed mb-10 font-sans">
            <T>
              Straight answers about products, delivery, pricing, and expert advice — so you can
              decide with confidence.
            </T>
          </p>

          <div className="max-w-xl mx-auto">
            <div className="relative">
              <FaSearch
                className="absolute start-5 top-1/2 z-10 -translate-y-1/2 text-white/75 w-4 h-4 pointer-events-none"
                aria-hidden="true"
              />
              <LocalizedInput
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions..."
                className="w-full px-6 py-4 ps-14 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/75 focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent backdrop-blur-sm transition-all font-sans"
                aria-label="Search FAQs"
              />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 50"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
        >
          <path
            d="M0 50L1440 50L1440 20C1200 50 960 0 720 15C480 30 240 5 0 20L0 50Z"
            fill="#FDFAF4"
          />
        </svg>
      </div>
    </section>
  )
})
FAQHero.displayName = 'FAQHero'
export default FAQHero
