import { T } from '../../i18n/Language'
import { lazy, Suspense } from 'react'
import SEO from '../../components/common/SEO'
import { useBrands } from '../../hooks/useBrands'
import Spinner from '../../components/loaders/Spinner'
import BrandsHero from './components/BrandsHero'
import BrandsGrid from './components/BrandsGrid'
import ResourceError from '../../components/common/ResourceError'
const WhyBrandsMatter = lazy(() => import('./components/WhyBrandsMatter'))
const BrandsCTA = lazy(() => import('./components/BrandsCTA'))
const Brands = () => {
  const { brands, loading, error, refreshBrands } = useBrands()
  return (
    <>
      <SEO />

      <BrandsHero />

      <section className="section-padding bg-cream">
        <div className="container-premium">
          <T>
            {error && (
              <ResourceError
                message={
                  brands.length
                    ? 'Could not refresh brands. Showing the last results.'
                    : 'Could not load brands. Check your connection and try again.'
                }
                onRetry={refreshBrands}
                loading={loading}
              />
            )}
            {loading && brands.length === 0 ? (
              <div className="flex justify-center items-center h-64">
                <Spinner />
              </div>
            ) : brands.length === 0 ? (
              error ? null : (
                <div className="text-center py-12">
                  <p className="text-primary-300 text-lg font-sans">
                    <T>No brands available at the moment.</T>
                  </p>
                </div>
              )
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
