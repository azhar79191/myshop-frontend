import { responsiveImage } from '../../utils/responsiveImages'
import { Localized } from '../../i18n/Language'
import { useState, memo } from 'react'
import { ImageOff } from 'lucide-react'

/**
 * Lazy Loading Image Component
 * Only loads images when they enter the viewport
 * Improves performance by reducing initial page load
 */
const LazyImage = memo(
  ({
    src,
    alt,
    className = '',
    imgClassName = '',
    fit = 'cover',
    onClick,
    placeholderClassName = 'bg-primary-700 animate-pulse',
    loading = 'lazy',
    sizes,
    width,
    height,
  }) => {
    // Tie status to the source instead of resetting it in an effect. A cached
    // image can load before an effect runs, which previously hid it again.
    const [loadedSource, setLoadedSource] = useState(null)
    const [failedSource, setFailedSource] = useState(null)
    const isLoaded = loadedSource === src
    const hasError = failedSource === src

    return (
      <div className={`relative ${className}`} onClick={onClick}>
        {(!src || hasError) && (
          <Localized
            as="div"
            role="img"
            aria-label={alt || 'Image unavailable'}
            className="absolute inset-0 flex items-center justify-center bg-[#f1f4ed] text-primary-600"
          >
            <ImageOff size={28} aria-hidden="true" />
          </Localized>
        )}
        {src && !isLoaded && !hasError && (
          <div className={`absolute inset-0 ${placeholderClassName}`} />
        )}

        {src && !hasError && (
          <Localized
            as="img"
            key={src}
            {...responsiveImage(src, sizes)}
            width={width}
            height={height}
            alt={alt}
            className={`w-full h-full transition-opacity duration-300 ${
              isLoaded || hasError ? 'opacity-100' : 'opacity-0'
            } ${imgClassName}`}
            style={{ objectFit: fit }}
            onLoad={() => setLoadedSource(src)}
            onError={() => setFailedSource(src)}
            loading={loading}
            decoding="async"
            fetchpriority={loading === 'eager' ? 'high' : 'auto'}
          />
        )}
      </div>
    )
  },
)

LazyImage.displayName = 'LazyImage'

export default LazyImage
