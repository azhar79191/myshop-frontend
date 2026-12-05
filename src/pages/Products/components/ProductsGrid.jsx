import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { memo } from 'react'
import ProductCard from '../../../components/cards/ProductCard'
import { SkeletonProductGrid } from '../../../components/loaders/SkeletonLoader'

/**
 * Products Grid Component
 * Displays products in grid or list view
 */
const ProductsGrid = memo(
  ({ products, loading, error, viewMode, clearSearch, suggestions = [], onSuggestion }) => {
    if (loading) {
      return <SkeletonProductGrid count={12} />
    }
    if (error) {
      return (
        <div className="text-center py-16">
          <p className="text-red-500 mb-4">
            <T>{error}</T>
          </p>
          <button onClick={clearSearch} className="btn-primary">
            <T>Clear Filters</T>
          </button>
        </div>
      )
    }
    if (products.length === 0) {
      return (
        <div className="text-center py-16">
          <p className="text-primary-300 text-lg mb-4 font-sans">
            <T>No products found matching your criteria.</T>
          </p>
          {suggestions.length > 0 && (
            <div className="search-suggestions">
              <p>
                <T>Try a similar search</T>
              </p>
              {suggestions.map((suggestion) => (
                <button type="button" key={suggestion} onClick={() => onSuggestion(suggestion)}>
                  <T>{suggestion}</T>
                </button>
              ))}
            </div>
          )}
          <p className="mb-5">
            <T>
              Search by crop, product name, active ingredient or Urdu name. You can also remove
              filters to see more products.
            </T>
          </p>
          <button onClick={clearSearch} className="btn-primary">
            <T>View All Products</T>
          </button>
        </div>
      )
    }
    return (
      <Localized
        as="div"
        className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'harvest-product-list grid-cols-1'}`}
        role="list"
        aria-label="Products"
      >
        <T>
          {products.map((product, index) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))}
        </T>
      </Localized>
    )
  },
)
ProductsGrid.displayName = 'ProductsGrid'
export default ProductsGrid
