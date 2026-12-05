import { useState, useCallback, useMemo } from 'react'
import { useCatalogData, useDataActions } from '../contexts/DataContext'

/**
 * Custom hook for brand operations
 * Uses preloaded data from DataContext for instant loading
 */
export const useBrands = (initialFilters = {}) => {
  const dataContext = useCatalogData()
  const { refreshData } = useDataActions()
  const [filters, setFilters] = useState(initialFilters)

  // Use preloaded brand data
  const allBrands = dataContext.brandList

  // Apply filters
  const brands = useMemo(() => {
    let filtered = [...allBrands]

    // Always filter out inactive brands on frontend
    filtered = filtered.filter((brand) => brand.isActive !== false)

    if (filters.featured !== undefined) {
      filtered = filtered.filter((brand) => brand.featured === filters.featured)
    }

    if (filters.search) {
      const query = filters.search.toLowerCase()
      filtered = filtered.filter(
        (brand) =>
          brand.name?.toLowerCase().includes(query) ||
          brand.description?.toLowerCase().includes(query),
      )
    }

    if (filters.limit) {
      filtered = filtered.slice(0, filters.limit)
    }

    return filtered
  }, [allBrands, filters])

  // Get featured brands (only active)
  const featuredBrands = useMemo(() => {
    return allBrands.filter((brand) => brand.featured && brand.isActive !== false)
  }, [allBrands])

  // Update filters
  const updateFilters = useCallback((newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
  }, [])

  // Reset filters
  const resetFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [initialFilters])

  // Search brands
  const searchBrands = useCallback(
    (query) => {
      updateFilters({ search: query })
    },
    [updateFilters],
  )

  // Get brand by ID
  const getBrandById = useCallback(
    (id) => {
      return allBrands.find((brand) => brand._id === id)
    },
    [allBrands],
  )

  // Refresh brand data
  const refreshBrands = useCallback(() => {
    refreshData('brandList')
  }, [refreshData])

  return {
    brands,
    featuredBrands,
    loading: dataContext.resourceLoading.brandList ?? dataContext.secondaryLoading,
    error: dataContext.resourceErrors.brandList || dataContext.error,
    filters,
    updateFilters,
    resetFilters,
    searchBrands,
    getBrandById,
    refreshBrands,
  }
}

export default useBrands
