import { Localized } from '../../i18n/Language'
import { T } from '../../i18n/Language'
import './media.css'
import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import SEO from '../../components/common/SEO'
import { useGallery } from '../../hooks/useGallery'
import GalleryHero from './components/GalleryHero'
import GalleryFilter from './components/GalleryFilter'
import GalleryGrid from './components/GalleryGrid'
import GalleryGridSkeleton from './components/GalleryGridSkeleton'
import GalleryLightbox from './components/GalleryLightbox'
import { FaImages, FaLayerGroup, FaCamera } from 'react-icons/fa'
const Gallery = () => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [activeFilter, setActiveFilter] = useState('All')
  const [mediaFilter, setMediaFilter] = useState('all')
  const { galleryImages, loading, error, hasMore, loadingMore, loadMore } = useGallery()
  const categories = useMemo(
    () => ['All', ...new Set(galleryImages.map((img) => img.category).filter(Boolean))],
    [galleryImages],
  )
  const filteredImages = useMemo(
    () =>
      galleryImages.filter(
        (item) =>
          (activeFilter === 'All' || item.category === activeFilter) &&
          (mediaFilter === 'all' || (item.mediaType || 'image') === mediaFilter),
      ),
    [galleryImages, activeFilter, mediaFilter],
  )
  const stats = [
    {
      icon: FaImages,
      value: galleryImages.length,
      label: 'Media Items',
    },
    {
      icon: FaLayerGroup,
      value: categories.length - 1,
      label: 'Categories',
    },
    {
      icon: FaCamera,
      value: filteredImages.length,
      label: 'Showing',
    },
  ]
  return (
    <>
      <SEO />

      <GalleryHero />

      <section className="section-padding bg-cream">
        <div className="container-premium">
          {/* Stats bar */}
          <T>
            {!loading && galleryImages.length > 0 && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -16,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.5,
                }}
                className="mb-10 grid grid-cols-3 gap-4 max-w-lg mx-auto"
              >
                <T>
                  {stats.map(({ icon: Icon, value, label }) => (
                    <div
                      key={label}
                      className="text-center p-4 bg-white rounded-2xl shadow-card border border-primary-700"
                    >
                      <Icon className="w-5 h-5 text-gold mx-auto mb-2" />
                      <p className="text-2xl font-bold text-forest font-sans">
                        <T>{value}</T>
                      </p>
                      <p className="text-primary-500 text-xs mt-0.5 font-sans">
                        <T>{label}</T>
                      </p>
                    </div>
                  ))}
                </T>
              </motion.div>
            )}
          </T>

          {/* Filter */}
          <T>
            {!loading && galleryImages.length > 0 && (
              <GalleryFilter
                categories={categories}
                activeFilter={activeFilter}
                setActiveFilter={setActiveFilter}
                totalCount={galleryImages.length}
                filteredCount={filteredImages.length}
              />
            )}
          </T>

          <Localized
            as="div"
            className="flex flex-wrap justify-center gap-3 mb-8"
            role="group"
            aria-label="Media type"
          >
            <T>
              {[
                ['all', 'All media'],
                ['image', 'Photos'],
                ['video', 'Videos'],
              ].map(([type, label]) => (
                <button
                  key={type}
                  onClick={() => setMediaFilter(type)}
                  aria-pressed={mediaFilter === type}
                  className={`px-5 py-2.5 rounded-xl border text-sm font-semibold ${mediaFilter === type ? 'bg-primary text-white border-primary' : 'bg-white text-primary border-primary-700'}`}
                >
                  <T>{label}</T>
                </button>
              ))}
            </T>
          </Localized>
          {/* Grid */}
          <T>
            {loading ? (
              <GalleryGridSkeleton count={12} />
            ) : galleryImages.length === 0 ? (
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
                <div className="w-24 h-24 mx-auto mb-6 bg-primary-800 rounded-2xl flex items-center justify-center">
                  <FaCamera className="w-10 h-10 text-primary-500" />
                </div>
                <h3 className="text-forest font-bold text-2xl mb-2 font-sans">
                  <T>No Media Yet</T>
                </h3>
                <p className="text-primary-500 font-sans">
                  <T>Check back soon for photos and videos!</T>
                </p>
              </motion.div>
            ) : (
              <GalleryGrid filteredImages={filteredImages} setSelectedImage={setSelectedImage} />
            )}
          </T>
          {hasMore && (
            <div className="mt-8 flex flex-col items-center gap-3">
              {error && (
                <p role="alert" className="text-sm text-red-700">
                  <T>Could not load more media.</T>
                </p>
              )}
              <button
                type="button"
                className="btn-secondary min-h-11 min-w-44"
                onClick={loadMore}
                disabled={loadingMore}
              >
                <T>{loadingMore ? 'Loading media…' : 'Load more media'}</T>
              </button>
            </div>
          )}
        </div>
      </section>

      <GalleryLightbox
        selectedImage={selectedImage}
        setSelectedImage={setSelectedImage}
        images={filteredImages}
      />
    </>
  )
}
export default Gallery
