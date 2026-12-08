import { useState, useCallback, useMemo } from 'react'
import { useContentData, useDataActions } from '../contexts/DataContext'

/**
 * Custom hook for gallery operations
 * Uses preloaded data from DataContext for instant loading
 */
export const useGallery = (initialFilters = {}) => {
  const dataContext = useContentData()
  const { refreshData, loadMoreGallery } = useDataActions()
  const [filters, setFilters] = useState(initialFilters)

  // Use preloaded gallery data
  const allGalleryImages = dataContext.gallery

  // Apply filters
  const galleryImages = useMemo(() => {
    let filtered = [...allGalleryImages]

    // Always filter out inactive gallery images
    filtered = filtered.filter((img) => img.isActive !== false)

    if (filters.category) {
      filtered = filtered.filter((img) => img.category === filters.category)
    }

    if (filters.limit) {
      filtered = filtered.slice(0, filters.limit)
    }

    return filtered
  }, [allGalleryImages, filters])

  // Update filters
  const updateFilters = useCallback((newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
  }, [])

  // Reset filters
  const resetFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [initialFilters])

  // Refresh gallery data
  const refreshGallery = useCallback(() => {
    refreshData('gallery')
  }, [refreshData])

  return {
    galleryImages,
    loading: dataContext.resourceLoading.gallery ?? dataContext.secondaryLoading,
    error: dataContext.resourceErrors.gallery || dataContext.error,
    hasMore: dataContext.galleryPagination.currentPage < dataContext.galleryPagination.totalPages,
    loadingMore: dataContext.galleryPageLoading,
    loadMore: loadMoreGallery,
    filters,
    updateFilters,
    resetFilters,
    refreshGallery,
  }
}

export default useGallery
