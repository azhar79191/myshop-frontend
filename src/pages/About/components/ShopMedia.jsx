import { ArrowUpRight } from 'lucide-react'
import { T } from '../../../i18n/Language'
import { Link } from '../../../routing/localizedRouter'
import { useGallery } from '../../../hooks/useGallery'
import LazyImage from '../../../components/common/LazyImage'

export default function ShopMedia() {
  const { galleryImages } = useGallery()
  const photos = galleryImages
    .filter(
      (item) =>
        item.mediaType !== 'video' &&
        item.image &&
        ['Store', 'Team', 'Field Work'].includes(item.category),
    )
    .slice(0, 3)
  if (!photos.length) return null
  return (
    <section className="section-padding bg-cream">
      <div className="container-premium">
        <div className="shop-media-heading">
          <div>
            <p className="site-eyebrow">
              <T>Media</T>
            </p>
            <h2>
              <T>Our shop and field work</T>
            </h2>
          </div>
          <Link className="service-book-link" to="/media">
            <T>Media</T>
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="shop-media-grid">
          {photos.map((photo) => (
            <figure key={photo._id}>
              <LazyImage
                src={photo.image}
                alt={photo.title}
                width={640}
                height={480}
                className="aspect-[4/3]"
                imgClassName="w-full h-full object-cover"
              />
              <figcaption>
                <T>{photo.title}</T>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
