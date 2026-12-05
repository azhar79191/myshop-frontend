import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { FaTimes } from 'react-icons/fa'

/**
 * Active Filters Component
 * Displays currently active filters as badges
 */
const ActiveFilters = memo(
  ({
    filters,
    searchQuery,
    handleCategoryChange,
    handleBrandChange,
    clearSearch,
    handleCropChange,
  }) => {
    if (!filters.crop && !filters.category && !filters.brand && !searchQuery) {
      return null
    }
    return (
      <div className="catalog-active-filters flex flex-wrap items-center gap-2 mb-6">
        <span className="text-primary-300 text-sm">
          <T>Active filters:</T>
        </span>
        {filters.crop && (
          <span className="px-3 py-1 bg-gold/10 text-gold rounded-full text-xs font-medium flex items-center gap-1">
            <T>{filters.crop}</T>
            <Localized as="button" onClick={handleCropChange} aria-label="Remove crop filter">
              <FaTimes />
            </Localized>
          </span>
        )}
        <T>
          {filters.category && (
            <span className="px-3 py-1 bg-gold/10 text-gold rounded-full text-xs font-medium flex items-center gap-1">
              <T>{filters.category}</T>
              <Localized
                as="button"
                onClick={() => handleCategoryChange(filters.category)}
                aria-label={`Remove ${filters.category} filter`}
              >
                <FaTimes className="w-3 h-3" />
              </Localized>
            </span>
          )}
        </T>
        <T>
          {filters.brand && (
            <span className="px-3 py-1 bg-gold/10 text-gold rounded-full text-xs font-medium flex items-center gap-1">
              <T>{filters.brand}</T>
              <Localized
                as="button"
                onClick={() => handleBrandChange(filters.brand)}
                aria-label={`Remove ${filters.brand} filter`}
              >
                <FaTimes className="w-3 h-3" />
              </Localized>
            </span>
          )}
        </T>
        <T>
          {searchQuery && (
            <span className="px-3 py-1 bg-gold/10 text-gold rounded-full text-xs font-medium flex items-center gap-1">
              <T>Search: </T>
              <T>{searchQuery}</T>
              <Localized as="button" onClick={clearSearch} aria-label="Clear search">
                <FaTimes className="w-3 h-3" />
              </Localized>
            </span>
          )}
        </T>
      </div>
    )
  },
)
ActiveFilters.displayName = 'ActiveFilters'
export default ActiveFilters
