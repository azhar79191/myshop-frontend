import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { Link } from '../../../routing/localizedRouter'
import { motion } from 'framer-motion'
import { FaArrowRight } from 'react-icons/fa'
import ProductCard from '../../../components/cards/ProductCard'
import { useCatalogData, useDataActions } from '../../../contexts/DataContext'
import { ProductGridSkeleton } from '../../../components/ui/ProductCardSkeleton'
import ResourceError from '../../../components/common/ResourceError'
const FeaturedProducts = memo(() => {
  const {
    featuredProducts,
    loading: primaryLoading,
    resourceLoading,
    resourceErrors,
  } = useCatalogData()
  const { refreshData } = useDataActions()
  const loading = resourceLoading.featuredProducts ?? primaryLoading
  return (
    <section className="section-padding bg-cream">
      <div className="container-premium">
        {/* Header */}
        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          className="text-center mb-14"
        >
          <p className="farm-eyebrow justify-center">
            <T>{'\n            Explore the product range\n          '}</T>
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-forest mb-4">
            <T>Find what your field needs.</T>
          </h2>
          <p className="text-primary-500 text-lg max-w-xl mx-auto font-sans">
            <T>
              Browse our featured products. Check pack sizes, then ask our team to confirm current
              prices and availability.
            </T>
          </p>
        </motion.div>

        <T>
          {resourceErrors.featuredProducts && (
            <ResourceError
              message={
                featuredProducts.length
                  ? 'Could not refresh products. Showing the last results.'
                  : 'Could not load products. Check your connection and try again.'
              }
              onRetry={() => refreshData('featuredProducts')}
              loading={loading}
            />
          )}
          {loading && featuredProducts.length > 0 && (
            <p className="mb-4 text-sm text-primary-500" role="status">
              <T>Updating products…</T>
            </p>
          )}
          {loading && featuredProducts.length === 0 ? (
            <ProductGridSkeleton count={6} />
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <T>
                {featuredProducts.map((product, index) => (
                  <ProductCard key={product._id} product={product} index={index} />
                ))}
              </T>
            </div>
          ) : null}
        </T>

        <div className="text-center mt-12">
          <Link to="/products" className="btn-primary">
            <T>View All Products</T>
            <FaArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
})
FeaturedProducts.displayName = 'FeaturedProducts'
export default FeaturedProducts
