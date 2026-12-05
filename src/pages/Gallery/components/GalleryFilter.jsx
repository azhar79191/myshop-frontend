import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { FaThLarge, FaImage, FaCog, FaTractor, FaStore, FaSeedling } from 'react-icons/fa'
const categoryIcons = {
  All: FaThLarge,
  Products: FaImage,
  Equipment: FaCog,
  'Field Work': FaTractor,
  Store: FaStore,
  Seeds: FaSeedling,
}
const GalleryFilter = memo(
  ({ categories, activeFilter, setActiveFilter, totalCount, filteredCount }) => {
    return (
      <motion.div
        initial={{
          opacity: 0,
          y: -10,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.4,
        }}
        className="mb-10"
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <T>
            {categories.map((category) => {
              const Icon = categoryIcons[category] || FaImage
              const isActive = activeFilter === category
              return (
                <motion.button
                  key={category}
                  whileTap={{
                    scale: 0.95,
                  }}
                  onClick={() => setActiveFilter(category)}
                  className={`relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 border font-sans ${isActive ? 'bg-gold text-forest border-gold shadow-gold' : 'bg-white text-primary-500 border-primary-700 hover:border-gold/50 hover:text-forest'}`}
                  aria-pressed={isActive}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${isActive ? 'text-forest' : 'text-primary-400'}`}
                  />
                  <T>{category}</T>
                </motion.button>
              )
            })}
          </T>
        </div>

        <p className="text-center text-primary-500 text-sm mt-4 font-sans">
          <T>Showing </T>
          <span className="text-gold font-semibold">
            <T>{filteredCount}</T>
          </span>
          <T> of</T>
          <T> </T>
          <span className="font-semibold text-forest">
            <T>{totalCount}</T>
          </span>
          <T> media items</T>
          <T>
            {activeFilter !== 'All' && (
              <span>
                <T> in </T>
                <span className="text-gold font-semibold">
                  <T>{activeFilter}</T>
                </span>
              </span>
            )}
          </T>
        </p>
      </motion.div>
    )
  },
)
GalleryFilter.displayName = 'GalleryFilter'
export default GalleryFilter
