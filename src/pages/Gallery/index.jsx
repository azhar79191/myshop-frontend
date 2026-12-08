import { Localized } from '../../i18n/Language'
import { T } from '../../i18n/Language'
import './media.css'
import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import SEO from '../../components/common/SEO'
import { useGallery } from '../../hooks/useGallery'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { useSearchParams } from '../../routing/localizedRouter'
import GalleryHero from './components/GalleryHero'
import GalleryFilter from './components/GalleryFilter'
import GalleryGrid from './components/GalleryGrid'
import GalleryGridSkeleton from './components/GalleryGridSkeleton'
import GalleryLightbox from './components/GalleryLightbox'
import { FaImages, FaLayerGroup, FaCamera } from 'react-icons/fa'
const Gallery = () => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const settings = useSiteSettings()
  const activeFilter = searchParams.get('category') || 'All'
  const requestedType = searchParams.get('type')
  const mediaFilter = ['image', 'video'].includes(requestedType) ? requestedType : 'all'
  const {
    galleryImages,
    allGalleryImages,
    galleryTotal,
    filteredTotal,
    loading,
    error,
    hasMore,
    loadingMore,
    loadMore,
    refreshGallery,
  } = useGallery({
    category: activeFilter === 'All' ? '' : activeFilter,
    type: mediaFilter === 'all' ? '' : mediaFilter,
  })
  const updateGalleryFilters = (category, type) => {
    const next = new URLSearchParams(searchParams)
    if (category && category !== 'All') next.set('category', category)
    else next.delete('category')
    if (type && type !== 'all') next.set('type', type)
    else next.delete('type')
    setSearchParams(next)
  }
  const setActiveFilter = (category) => updateGalleryFilters(category, mediaFilter)
  const setMediaFilter = (type) => updateGalleryFilters(activeFilter, type)
  const categories = useMemo(
    () => [
      'All',
      ...new Set(
        [
          ...(Array.isArray(settings.categories?.gallery) ? settings.categories.gallery : []),
          ...allGalleryImages.map((img) => img.category),
          activeFilter === 'All' ? '' : activeFilter,
        ].filter(Boolean),
      ),
    ],
    [settings.categories, allGalleryImages, activeFilter],
  )
  const stats = [
    {
      icon: FaImages,
      value: galleryTotal,
      label: 'Media Items',
    },
    {
      icon: FaLayerGroup,
      value: categories.length - 1,
      label: 'Categories',
    },
    {
      icon: FaCamera,
      value: galleryImages.length,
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
            {!loading && (galleryTotal > 0 || activeFilter !== 'All' || mediaFilter !== 'all') && (
              <GalleryFilter
                categories={categories}
                activeFilter={activeFilter}
                setActiveFilter={setActiveFilter}
                totalCount={filteredTotal}
                filteredCount={galleryImages.length}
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
            ) : error && galleryImages.length === 0 ? (
              <div className="text-center py-16">
                <p role="alert" className="text-red-700 mb-4">
                  <T>Could not load media.</T>
                </p>
                <button type="button" className="btn-secondary" onClick={refreshGallery}>
                  <T>Retry</T>
                </button>
              </div>
            ) : galleryImages.length === 0 &&
              galleryTotal === 0 &&
              activeFilter === 'All' &&
              mediaFilter === 'all' ? (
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
              <GalleryGrid filteredImages={galleryImages} setSelectedImage={setSelectedImage} />
            )}
          </T>
          {error && galleryImages.length > 0 && (
            <p role="alert" className="text-sm text-red-700 text-center mt-6">
              <T>Could not load more media.</T>
            </p>
          )}
          {hasMore && (
            <div className="mt-8 flex flex-col items-center gap-3">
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
        images={galleryImages}
      />
    </>
  )
}
export default Gallery
