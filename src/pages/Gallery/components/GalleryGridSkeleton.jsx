import { T } from '../../../i18n/Language'
const GalleryGridSkeleton = ({ count = 12 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
    <T>
      {Array.from({
        length: count,
      }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-primary-700 animate-pulse overflow-hidden"
          style={{
            aspectRatio: '4/3',
            animationDelay: `${i * 60}ms`,
          }}
        >
          {/* Shimmer effect */}
          <div className="h-full w-full relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-shimmer" />
          </div>
        </div>
      ))}
    </T>
  </div>
)
export default GalleryGridSkeleton
