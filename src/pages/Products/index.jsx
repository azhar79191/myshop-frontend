import { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useSearchParams } from '../../routing/localizedRouter'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { useLanguage } from '../../i18n/Language'
import { trackJourney } from '../../utils/journeyAnalytics'
import SEO from '../../components/common/SEO'
import { useProducts } from '../../hooks/useProducts'
import Spinner from '../../components/loaders/Spinner'
import { readProductFilters, updateProductParams } from '../../utils/productFilters'

// Eager load above-the-fold components
import ProductsHeader from './components/ProductsHeader'
import ProductsToolbar from './components/ProductsToolbar'
import ActiveFilters from './components/ActiveFilters'
import ProductsGrid from './components/ProductsGrid'

// Lazy load sidebar (below the fold on mobile)
const ProductsFilters = lazy(() => import('./components/ProductsFilters'))
const Pagination = lazy(() => import('./components/Pagination'))

/**
 * Products Page
 * Product listing with search, filter, and pagination
 * Optimized with component-based architecture
 */
const Products = () => {
  const { locale } = useLanguage()
  const reducedMotion = useReducedMotion()
  const lastSearchEvent = useRef('')
  const { cropSolutions } = useSiteSettings()
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const urlFilters = useMemo(() => readProductFilters(searchParams), [searchParams])
  const {
    products,
    suggestions,
    resolvedFilterKey,
    categories,
    brands,
    loading,
    error,
    pagination,
    filters,
    fetchProducts,
  } = useProducts(urlFilters, {
    filters: urlFilters,
  })
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '')
  }, [searchParams])
  useEffect(() => {
    if (loading || error || !filters.search || resolvedFilterKey !== JSON.stringify(filters)) return
    const key = JSON.stringify([filters, pagination.totalItems])
    if (lastSearchEvent.current === key) return
    lastSearchEvent.current = key
    const values = {
      search_length: filters.search.length,
      result_count: pagination.totalItems,
      has_filters: Boolean(filters.crop || filters.brand || filters.category),
      locale,
      placement: 'catalog',
    }
    trackJourney('product_search', values)
    if (!pagination.totalItems) trackJourney('search_no_results', values)
  }, [loading, error, filters, pagination.totalItems, locale, resolvedFilterKey])
  const changeParams = (changes) => {
    setSearchParams(updateProductParams(searchParams, changes))
  }
  const handleSearch = (e) => {
    e.preventDefault()
    const search = searchQuery.trim()
    changeParams({
      search,
      page: 1,
    })
  }
  const handleCategoryChange = (category) => {
    const newCategory = filters.category === category ? '' : category
    changeParams({
      category: newCategory,
      page: 1,
    })
  }
  const handleBrandChange = (brand) => {
    const newBrand = filters.brand === brand ? '' : brand
    changeParams({
      brand: newBrand,
      page: 1,
    })
  }
  const handlePageChange = (page) => {
    changeParams({
      page,
    })
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'instant' : 'smooth',
    })
  }
  const handleSortChange = (sort) => changeParams({ sort, page: 1 })
  const clearSearch = () => {
    setSearchQuery('')
    setSearchParams({})
  }
  return (
    <>
      <SEO noIndex={!loading && !error && products.length === 0} />

      {/* Header with search */}
      <ProductsHeader
        searchParams={searchParams}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
      />

      {/* Products Section */}
      <section className="bg-cream py-8 lg:py-12">
        <div className="container-premium">
          <div className="flex flex-col lg:flex-row gap-8 lg:items-stretch">
            {/* Sidebar Filters - Lazy loaded */}
            <Suspense
              fallback={
                <div className="lg:w-64 flex-shrink-0">
                  <Spinner />
                </div>
              }
            >
              <ProductsFilters
                categories={categories}
                brands={brands}
                filters={filters}
                handleCategoryChange={handleCategoryChange}
                handleBrandChange={handleBrandChange}
                clearSearch={clearSearch}
                showFilters={showFilters}
                closeFilters={() => setShowFilters(false)}
                crops={[
                  ...new Set(
                    [...(cropSolutions || []).map((crop) => crop.name), filters.crop].filter(
                      Boolean,
                    ),
                  ),
                ]}
                handleCropChange={(crop) => changeParams({ crop, page: 1 })}
              />
            </Suspense>

            {/* Product Grid */}
            <div className="min-w-0 flex-1">
              {/* Toolbar */}
              <ProductsToolbar
                productsCount={products.length}
                totalItems={pagination.totalItems}
                sort={filters.sort}
                onSortChange={handleSortChange}
                viewMode={viewMode}
                setViewMode={setViewMode}
                setShowFilters={setShowFilters}
                showFilters={showFilters}
                activeFilterCount={
                  [filters.crop, filters.category, filters.brand].filter(Boolean).length
                }
              />

              {/* Active Filters */}
              <ActiveFilters
                handleCropChange={() =>
                  changeParams({
                    crop: '',
                    page: 1,
                  })
                }
                filters={filters}
                searchQuery={filters.search}
                handleCategoryChange={handleCategoryChange}
                handleBrandChange={handleBrandChange}
                clearSearch={() => {
                  setSearchQuery('')
                  changeParams({ search: '', page: 1 })
                }}
              />

              {/* Products Grid */}
              <ProductsGrid
                products={products}
                loading={loading}
                error={error}
                onRetry={fetchProducts}
                hasCurrentResults={resolvedFilterKey === JSON.stringify(filters)}
                viewMode={viewMode}
                clearSearch={clearSearch}
                suggestions={suggestions}
                onSuggestion={(search) => {
                  trackJourney('search_suggestion_click', { placement: 'catalog', locale })
                  changeParams({ search, page: 1 })
                }}
              />

              {/* Pagination - Lazy loaded */}
              <Suspense fallback={null}>
                <Pagination pagination={pagination} handlePageChange={handlePageChange} />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
export default Products
