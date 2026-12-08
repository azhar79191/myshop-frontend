import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { useContentData, useDataActions } from '../contexts/DataContext'

const EMPTY_FILTER_KEY = JSON.stringify(['', ''])

export const useGallery = (initialFilters = {}) => {
  const dataContext = useContentData()
  const { filterGallery, loadMoreGallery, refreshData } = useDataActions()
  const category = initialFilters.category || ''
  const type =
    initialFilters.type === 'image' || initialFilters.type === 'video' ? initialFilters.type : ''
  const filterKey = JSON.stringify([category, type])
  const requestedFilterKey = useRef(EMPTY_FILTER_KEY)
  const [resolvedFilterKey, setResolvedFilterKey] = useState(EMPTY_FILTER_KEY)

  useEffect(() => {
    if (!dataContext.galleryReady) return
    if (dataContext.galleryFilterMode === 'unknown') return
    if (dataContext.galleryFilterMode === 'client') {
      setResolvedFilterKey(filterKey)
      return
    }
    if (requestedFilterKey.current === filterKey) return
    requestedFilterKey.current = filterKey
    let active = true
    filterGallery({ category, type }).finally(() => {
      if (active) setResolvedFilterKey(filterKey)
    })
    return () => {
      active = false
    }
  }, [
    category,
    dataContext.galleryFilterMode,
    dataContext.galleryReady,
    filterGallery,
    filterKey,
    type,
  ])

  const loadMore = useCallback(
    () => loadMoreGallery({ category, type }),
    [loadMoreGallery, category, type],
  )
  const refreshGallery = useCallback(
    () =>
      dataContext.galleryFilterMode === 'server'
        ? filterGallery({ category, type })
        : refreshData('gallery'),
    [dataContext.galleryFilterMode, filterGallery, refreshData, category, type],
  )
  const allGalleryImages = useMemo(
    () => dataContext.gallery.filter((image) => image.isActive !== false),
    [dataContext.gallery],
  )
  const galleryImages = useMemo(
    () =>
      dataContext.galleryFilterMode === 'client'
        ? allGalleryImages.filter(
            (image) =>
              (!category || image.category === category) &&
              (!type || (image.mediaType || 'image') === type),
          )
        : allGalleryImages,
    [allGalleryImages, category, dataContext.galleryFilterMode, type],
  )
  const serverFiltering = dataContext.galleryFilterMode === 'server'
  const filterPending = serverFiltering && resolvedFilterKey !== filterKey

  return {
    galleryImages,
    allGalleryImages,
    pagination: dataContext.galleryPagination,
    galleryTotal: serverFiltering ? dataContext.galleryPagination.total : allGalleryImages.length,
    filteredTotal: serverFiltering
      ? dataContext.galleryPagination.filteredTotal
      : allGalleryImages.length,
    loading:
      (dataContext.resourceLoading.gallery ?? dataContext.secondaryLoading) ||
      !dataContext.galleryReady ||
      filterPending,
    error: dataContext.resourceErrors.gallery || dataContext.error,
    hasMore: dataContext.galleryPagination.hasMore,
    loadingMore: dataContext.galleryPageLoading,
    loadMore,
    refreshGallery,
    filterPending,
  }
}

export default useGallery
