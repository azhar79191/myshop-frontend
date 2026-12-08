import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { FaFilter, FaThLarge, FaList } from 'react-icons/fa'
const ProductsToolbar = memo(
  ({
    productsCount,
    totalItems,
    sort,
    onSortChange,
    viewMode,
    setViewMode,
    setShowFilters,
    showFilters,
    activeFilterCount = 0,
  }) => {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <p className="text-primary-300 text-sm font-sans">
          <T>{`Showing ${productsCount} of ${totalItems} products`}</T>
        </p>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-primary-300 font-sans">
            <span>
              <T>Sort by</T>
            </span>
            <select
              id="product-sort"
              value={sort}
              onChange={(event) => onSortChange(event.target.value)}
              className="min-h-11 rounded-lg border border-primary-700 bg-white px-3 text-forest"
            >
              <option value="-createdAt">
                <T>Newest first</T>
              </option>
              <option value="createdAt">
                <T>Oldest first</T>
              </option>
              <option value="name">
                <T>Name A to Z</T>
              </option>
              <option value="-name">
                <T>Name Z to A</T>
              </option>
              <option value="sizes.price">
                <T>Price: low to high</T>
              </option>
              <option value="-sizes.price">
                <T>Price: high to low</T>
              </option>
            </select>
          </label>
          <Localized
            as="button"
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden flex items-center gap-2 p-2 bg-white rounded-lg shadow-card text-forest hover:text-gold border border-primary-700 transition-colors"
            aria-label={showFilters ? 'Hide filters' : 'Show filters'}
            aria-expanded={showFilters}
            aria-haspopup="dialog"
          >
            <FaFilter className="w-5 h-5" />
            <span>
              <T>Filters</T> ({activeFilterCount})
            </span>
          </Localized>
          <Localized
            as="div"
            className="hidden sm:flex items-center bg-white rounded-lg shadow-card p-1 border border-primary-700"
            role="group"
            aria-label="View mode"
          >
            <Localized
              as="button"
              onClick={() => setViewMode('grid')}
              className={`min-h-11 min-w-11 flex items-center justify-center p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-gold text-forest' : 'text-primary-300 hover:text-forest'}`}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
            >
              <FaThLarge className="w-4 h-4" />
            </Localized>
            <Localized
              as="button"
              onClick={() => setViewMode('list')}
              className={`min-h-11 min-w-11 flex items-center justify-center p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-gold text-forest' : 'text-primary-300 hover:text-forest'}`}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
            >
              <FaList className="w-4 h-4" />
            </Localized>
          </Localized>
        </div>
      </div>
    )
  },
)
ProductsToolbar.displayName = 'ProductsToolbar'
export default ProductsToolbar
