import { responsiveImage } from '../../../utils/responsiveImages'
import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { Play, ImageOff, Expand } from 'lucide-react'
const GalleryImage = memo(({ image, onClick, index = 0 }) => {
  const isVideo = image.mediaType === 'video'
  return (
    <Localized
      as={motion.button}
      type="button"
      initial={{
        opacity: 0,
        y: 16,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
      }}
      transition={{
        duration: 0.4,
        delay: Math.min(index % 8, 7) * 0.04,
      }}
      onClick={() => onClick(image)}
      className="gallery-tile group relative rounded-2xl overflow-hidden bg-primary shadow-card text-left w-full aspect-[4/3]"
      aria-label={`${isVideo ? 'Play video' : 'View photo'}: ${image.title}`}
    >
      <T>
        {isVideo ? (
          image.poster ? (
            <Localized
              as="img"
              {...responsiveImage(image.poster)}
              width={640}
              height={480}
              decoding="async"
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-premium" />
          )
        ) : (
          <Localized
            as="img"
            {...responsiveImage(image.image)}
            width={640}
            height={480}
            decoding="async"
            alt={image.title}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </T>
      <T>
        {!isVideo && !image.image && (
          <ImageOff className="absolute top-1/3 left-1/2 -translate-x-1/2 text-white" size={30} />
        )}
      </T>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
      <span className="absolute top-3 left-3 rounded-full bg-black/60 text-white text-[10px] font-semibold px-3 py-1">
        <T>{isVideo ? 'VIDEO' : 'PHOTO'}</T>
        <T>{image.category ? ` · ${image.category}` : ''}</T>
      </span>
      <span
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-14 h-14 rounded-full border border-white/40 bg-white/20 backdrop-blur-sm text-white transition-transform duration-300 group-hover:scale-110 ${isVideo ? '' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}
      >
        <T>
          {isVideo ? <Play size={24} fill="currentColor" className="ml-1" /> : <Expand size={22} />}
        </T>
      </span>
      <div className="absolute bottom-0 inset-x-0 p-4">
        <h3 className="text-white text-sm font-semibold">
          <T>{image.title}</T>
        </h3>
        <T>
          {image.description && (
            <p className="text-white/80 text-xs line-clamp-1 mt-1">
              <T>{image.description}</T>
            </p>
          )}
        </T>
      </div>
    </Localized>
  )
})
GalleryImage.displayName = 'GalleryImage'
export default GalleryImage
