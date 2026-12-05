import { T } from '../../i18n/Language'
import { lazy, Suspense } from 'react'
import SEO from '../../components/common/SEO'
import { useBrands } from '../../hooks/useBrands'
import Spinner from '../../components/loaders/Spinner'
import BrandsHero from './components/BrandsHero'
import BrandsGrid from './components/BrandsGrid'
const WhyBrandsMatter = lazy(() => import('./components/WhyBrandsMatter'))
const BrandsCTA = lazy(() => import('./components/BrandsCTA'))
const Brands = () => {
  const { brands, loading } = useBrands()
  return (
    <>
      <SEO />

      <BrandsHero />

      <section className="section-padding bg-cream">
        <div className="container-premium">
          <T>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <Spinner />
              </div>
            ) : brands.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-primary-300 text-lg font-sans">
                  <T>No brands available at the moment.</T>
                </p>
              </div>
            ) : (
              <BrandsGrid brands={brands} />
            )}
          </T>
        </div>
      </section>

      <Suspense fallback={<div className="h-32" />}>
        <WhyBrandsMatter />
      </Suspense>

      <Suspense fallback={<div className="h-32" />}>
        <BrandsCTA />
      </Suspense>
    </>
  )
}
export default Brands
