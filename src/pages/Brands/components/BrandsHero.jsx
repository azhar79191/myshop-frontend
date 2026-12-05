import PageHeader from '../../../components/layout/PageHeader'
import { T } from '../../../i18n/Language'
import { useBrands } from '../../../hooks/useBrands'

export default function BrandsHero() {
  const { brands } = useBrands()
  return (
    <PageHeader
      path="/brands"
      imageKey="brands"
      breadcrumb="Brands"
      eyebrow={<T>Authorized Dealer</T>}
    >
      <div className="page-header-chips">
        {brands.map((brand) => (
          <span key={brand._id || brand.name}>
            <T>{brand.name}</T>
          </span>
        ))}
      </div>
    </PageHeader>
  )
}
