import { initialCatalog } from '../utils/publicBootstrap'
import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { useCatalogData } from '../contexts/DataContext'
import apiClient from '../api/axios.js'

export const useProducts = (
  initialFilters = {},
  { enabled = true, filters: controlledFilters } = {},
) => {
  const dataContext = useCatalogData()
  const [initial] = useState(() =>
    enabled ? initialCatalog(controlledFilters || initialFilters) : null,
  )
  const initialPending = useRef(
    initial ? JSON.stringify(controlledFilters || initialFilters) : null,
  )
  const [resolvedFilterKey, setResolvedFilterKey] = useState(
    initial ? JSON.stringify(controlledFilters || initialFilters) : '',
  )
  const [suggestions, setSuggestions] = useState(initial?.suggestions || [])
  const [products, setProducts] = useState(initial?.data || [])
  const [pagination, setPagination] = useState(
    initial?.pagination || {
      currentPage: 1,
      totalPages: 0,
      totalItems: 0,
      itemsPerPage: 12,
    },
  )
  const [loading, setLoading] = useState(enabled && !initial)
  const [error, setError] = useState(null)
  const [storedFilters, setFilters] = useState(initialFilters)
  const filters = controlledFilters || storedFilters
  const requestId = useRef(0)

  const brands = useMemo(
    () =>
      dataContext.brandList.length > 0
        ? dataContext.brandList.filter((brand) => brand.isActive).map((brand) => brand.name)
        : dataContext.brands,
    [dataContext.brandList, dataContext.brands],
  )

  const fetchProducts = useCallback(
    async (customFilters = {}) => {
      const currentRequest = ++requestId.current
      setLoading(true)
      setError(null)
      setSuggestions([])
      try {
        const response = await apiClient.get('/products', {
          params: { ...filters, ...customFilters, available: true },
          _skipCache: true,
        })
        if (currentRequest === requestId.current) {
          setResolvedFilterKey(JSON.stringify({ ...filters, ...customFilters }))
          setProducts(response.data.data)
          setSuggestions(response.data.suggestions || [])
          setPagination(response.data.pagination)
        }
        return response.data
      } catch (failure) {
        if (currentRequest === requestId.current)
          setError(failure.message || 'Failed to fetch products')
        return null
      } finally {
        if (currentRequest === requestId.current) setLoading(false)
      }
    },
    [filters],
  )

  const updateFilters = useCallback(
    (newFilters) => setFilters((previous) => ({ ...previous, ...newFilters })),
    [],
  )
  const resetFilters = useCallback(() => setFilters({ page: 1, limit: 12 }), [])
  const searchProducts = useCallback(
    (search) => {
      updateFilters({ search, page: 1 })
    },
    [updateFilters],
  )

  const fetchProductById = useCallback(async (id) => {
    const response = await apiClient.get(`/products/${encodeURIComponent(id)}`, {
      _skipCache: true,
    })
    return response.data.success ? response.data.data : null
  }, [])

  const fetchRelatedProducts = useCallback(async (id, limit = 4) => {
    try {
      const response = await apiClient.get(`/products/${encodeURIComponent(id)}/related`, {
        params: { limit },
        _skipCache: true,
      })
      return response.data.data
    } catch {
      return []
    }
  }, [])

  useEffect(() => {
    if (enabled) {
      const skipInitial = initialPending.current === JSON.stringify(filters)
      initialPending.current = null
      if (!skipInitial) fetchProducts()
    }
    return () => {
      requestId.current += 1
    }
  }, [enabled, fetchProducts, filters])

  return {
    products,
    suggestions,
    resolvedFilterKey,
    featuredProducts: dataContext.featuredProducts,
    categories: dataContext.categories,
    brands,
    loading,
    error,
    pagination,
    filters,
    fetchProducts,
    searchProducts,
    updateFilters,
    resetFilters,
    fetchProductById,
    fetchRelatedProducts,
  }
}

export default useProducts
