import PageHeader from '../../../components/layout/PageHeader'
import { T } from '../../../i18n/Language'

const mediaTypes = ['Store Photos', 'Field Videos', 'Product Showcase']

export default function GalleryHero() {
  return (
    <PageHeader path="/media" imageKey="media" breadcrumb="Media" eyebrow={<T>Photos & Videos</T>}>
      <div className="page-header-chips">
        {mediaTypes.map((label) => (
          <span key={label}>
            <T>{label}</T>
          </span>
        ))}
      </div>
    </PageHeader>
  )
}
