import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GalleryImage from './GalleryImage'
import { FaCamera } from 'react-icons/fa'
const GalleryGrid = memo(({ filteredImages, setSelectedImage }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={filteredImages.length}
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        exit={{
          opacity: 0,
        }}
        transition={{
          duration: 0.3,
        }}
      >
        <T>
          {filteredImages.length === 0 ? (
            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="text-center py-24"
            >
              <div className="w-20 h-20 mx-auto mb-5 bg-primary-700 rounded-2xl flex items-center justify-center">
                <FaCamera className="w-8 h-8 text-primary-400" />
              </div>
              <h3 className="text-primary font-bold text-xl mb-2">
                <T>No media found</T>
              </h3>
              <p className="text-primary-500 text-sm">
                <T>Try selecting another category or media type</T>
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              <T>
                {filteredImages.map((image, index) => (
                  <GalleryImage
                    key={image._id}
                    image={image}
                    onClick={setSelectedImage}
                    index={index}
                  />
                ))}
              </T>
            </div>
          )}
        </T>
      </motion.div>
    </AnimatePresence>
  )
})
GalleryGrid.displayName = 'GalleryGrid'
export default GalleryGrid
