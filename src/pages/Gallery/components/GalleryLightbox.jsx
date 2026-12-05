import GalleryVideo from './GalleryVideo'
import { Localized, T, useLanguage } from '../../../i18n/Language'
import { memo, useEffect, useId, useRef, useState } from 'react'
import { X, ChevronLeft, ChevronRight, AlertCircle, Image, Film, Play } from 'lucide-react'
import { responsiveImage, imageAtWidth } from '../../../utils/responsiveImages'
import { useBodyScrollLock } from '../../../hooks/useBodyScrollLock'

const GalleryLightbox = memo(({ selectedImage, setSelectedImage, images = [] }) => {
  const dialog = useRef(null)
  const touch = useRef(null)
  const thumbnails = useRef(null)
  const titleId = useId()
  const { locale } = useLanguage()
  const [failedSource, setFailedSource] = useState(null)
  const [dimensions, setDimensions] = useState(null)
  const items = images.length ? images : selectedImage ? [selectedImage] : []
  const index = items.findIndex((item) => item._id === selectedImage?._id)
  const isVideo = selectedImage?.mediaType === 'video'
  const source = selectedImage?.image
  const rtl = locale === 'ur'
  useBodyScrollLock(Boolean(selectedImage))

  useEffect(() => {
    const modal = dialog.current
    if (selectedImage && !modal.open) modal.showModal()
    if (!selectedImage && modal.open) modal.close()
  }, [selectedImage])

  useEffect(() => {
    thumbnails.current
      ?.querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [selectedImage])

  const close = () => setSelectedImage(null)
  const navigate = (direction) => {
    const next = items[index + direction]
    if (next) setSelectedImage(next)
  }

  return (
    <Localized
      as="dialog"
      ref={dialog}
      className="media-viewer"
      aria-labelledby={titleId}
      onClose={close}
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      onKeyDown={(event) => {
        if (event.target.closest('video, input, textarea, select')) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          navigate((event.key === 'ArrowLeft' ? -1 : 1) * (rtl ? -1 : 1))
        }
      }}
    >
      {selectedImage && (
        <div className="media-viewer-content">
          <header className="media-viewer-toolbar">
            <div className="media-viewer-identity">
              <span className="media-viewer-type-icon" aria-hidden="true">
                {isVideo ? <Film size={19} /> : <Image size={19} />}
              </span>
              <div>
                <span className="media-viewer-type">
                  <T>{isVideo ? 'Video' : 'Photo'}</T>
                </span>
                <span className="media-viewer-count" aria-live="polite" aria-atomic="true">
                  <bdi>
                    {Math.max(0, index) + 1} / {items.length || 1}
                  </bdi>
                </span>
              </div>
            </div>
            <Localized
              as="button"
              autoFocus
              className="media-viewer-close"
              type="button"
              onClick={close}
              aria-label="Close media viewer"
            >
              <X size={21} aria-hidden="true" />
            </Localized>
          </header>

          <div className="media-viewer-body">
            <div
              className="media-viewer-stage"
              style={{
                '--media-aspect-ratio': isVideo
                  ? 16 / 9
                  : dimensions?.source === source
                    ? dimensions.ratio
                    : 4 / 3,
              }}
              onTouchStart={(event) => {
                if (event.touches.length !== 1) {
                  touch.current = null
                  return
                }
                const point = event.changedTouches[0]
                touch.current = { x: point.clientX, y: point.clientY }
              }}
              onTouchCancel={() => {
                touch.current = null
              }}
              onTouchEnd={(event) => {
                if (isVideo || !touch.current) return
                const point = event.changedTouches[0]
                const dx = point.clientX - touch.current.x
                const dy = point.clientY - touch.current.y
                touch.current = null
                if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
                  navigate((dx < 0 ? 1 : -1) * (rtl ? -1 : 1))
              }}
            >
              {isVideo ? (
                <GalleryVideo
                  key={`${selectedImage._id}:${selectedImage.video}`}
                  item={selectedImage}
                />
              ) : failedSource === source ? (
                <div className="media-playback-error" role="alert">
                  <AlertCircle size={32} aria-hidden="true" />
                  <p>
                    <T>This media could not be loaded.</T>
                  </p>
                  <button type="button" onClick={() => setFailedSource(null)}>
                    <T>Try again</T>
                  </button>
                </div>
              ) : (
                <Localized
                  as="img"
                  key={source}
                  {...responsiveImage(
                    source,
                    '(min-width: 900px) 800px, 100vw',
                    [640, 960, 1600, 2400],
                  )}
                  alt={selectedImage.title}
                  decoding="async"
                  onLoad={(event) =>
                    setDimensions({
                      source,
                      ratio: event.currentTarget.naturalWidth / event.currentTarget.naturalHeight,
                    })
                  }
                  onError={() => setFailedSource(source)}
                />
              )}
            </div>
            <section className="media-viewer-details" aria-labelledby={titleId}>
              {selectedImage.category && (
                <span className="media-viewer-category">
                  <T>{selectedImage.category}</T>
                </span>
              )}
              <h2 id={titleId}>
                <T>{selectedImage.title}</T>
              </h2>
              {selectedImage.description && (
                <p className="media-viewer-description">
                  <T>{selectedImage.description}</T>
                </p>
              )}
            </section>
          </div>

          <footer className="media-viewer-footer">
            <Localized
              as="button"
              className="media-viewer-nav"
              type="button"
              onClick={() => navigate(-1)}
              disabled={index <= 0}
              aria-label="Previous media"
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </Localized>
            <Localized
              as="div"
              ref={thumbnails}
              className="media-viewer-thumbnails"
              role="group"
              aria-label="Media items"
            >
              {items.map((item, position) => (
                <Localized
                  as="button"
                  key={item._id}
                  type="button"
                  className="media-viewer-thumbnail"
                  aria-label={`${item.mediaType === 'video' ? 'Play video' : 'View photo'}: ${item.title}`}
                  aria-pressed={position === index}
                  onClick={() => setSelectedImage(item)}
                >
                  {(item.mediaType === 'video' ? item.poster : item.image) ? (
                    <img
                      src={imageAtWidth(item.mediaType === 'video' ? item.poster : item.image, 160)}
                      width="64"
                      height="48"
                      alt=""
                      loading="lazy"
                    />
                  ) : (
                    <Film size={20} aria-hidden="true" />
                  )}
                  {item.mediaType === 'video' && item.poster && (
                    <Play size={16} className="media-viewer-thumbnail-play" aria-hidden="true" />
                  )}
                </Localized>
              ))}
            </Localized>
            <Localized
              as="button"
              className="media-viewer-nav"
              type="button"
              onClick={() => navigate(1)}
              disabled={index < 0 || index >= items.length - 1}
              aria-label="Next media"
            >
              <ChevronRight size={22} aria-hidden="true" />
            </Localized>
          </footer>
        </div>
      )}
    </Localized>
  )
})
GalleryLightbox.displayName = 'GalleryLightbox'
export default GalleryLightbox
