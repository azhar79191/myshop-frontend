import { readPublicBootstrap, loadPublicResources } from '../utils/publicBootstrap'
import { normalizeBusinessSettings } from '../utils/businessStatistics'
import { mergeSettings } from '../utils/mergeSettings'
import { readSavedTheme } from '../utils/siteTheme'
import { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react'
import apiClient, { clearCache, uploadFile } from '../api/axios'
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSiteSettings'
import { useSiteDocument } from '../hooks/useSiteDocument'
import { publicMediaParams, supportsPublicMediaFilters } from '../data/publicMedia'

const CatalogDataContext = createContext(null)
const ContentDataContext = createContext(null)
const DataActionsContext = createContext(null)
const SiteSettingsContext = createContext(null)

const getArrayData = (response) => {
  const value = response?.data?.data
  return Array.isArray(value) ? value : []
}

const mergeSiteSettings = (settings = {}) =>
  normalizeBusinessSettings(mergeSettings(DEFAULT_SITE_SETTINGS, settings))

const normalizeGalleryPagination = (pagination, fallbackPage = 1, fallbackItems = 0) => {
  const requestedPage = Number(pagination?.currentPage)
  const requestedTotal = Number(pagination?.totalPages)
  const currentPage =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : fallbackPage
  const totalPages =
    Number.isSafeInteger(requestedTotal) && requestedTotal >= currentPage
      ? requestedTotal
      : currentPage
  const totalItems = Number(pagination?.totalItems ?? pagination?.filteredTotal ?? fallbackItems)
  const filteredTotal = Number(pagination?.filteredTotal ?? totalItems)
  const total = Number(pagination?.total ?? totalItems)
  return {
    currentPage,
    totalPages,
    totalItems: Number.isSafeInteger(totalItems) && totalItems >= 0 ? totalItems : fallbackItems,
    filteredTotal:
      Number.isSafeInteger(filteredTotal) && filteredTotal >= 0 ? filteredTotal : fallbackItems,
    total: Number.isSafeInteger(total) && total >= 0 ? total : fallbackItems,
    hasMore:
      typeof pagination?.hasMore === 'boolean' ? pagination.hasMore : currentPage < totalPages,
  }
}

// FETCHERS — used for refreshData and invalidateAndRefresh (always fresh)
// Initial preload uses cache-enabled calls separately
const FETCHERS = {
  featuredProducts: () =>
    apiClient.get('/products/featured/list', { params: { limit: 6 }, _skipCache: true }),
  categories: () => apiClient.get('/products/categories/all', { _skipCache: true }),
  brands: () => apiClient.get('/products/brands/all', { _skipCache: true }),
  brandList: () =>
    apiClient.get('/brands', { params: { limit: 50, isActive: true }, _skipCache: true }),
  gallery: () =>
    apiClient.get('/media', {
      params: publicMediaParams(),
      _skipCache: true,
    }),
  faqs: () => apiClient.get('/faqs', { params: { limit: 100 }, _skipCache: true }),
  faqCategories: () => apiClient.get('/faqs/categories/all', { _skipCache: true }),
  testimonials: () =>
    apiClient.get('/testimonials/approved', { params: { limit: 20 }, _skipCache: true }),
}

// Initial public requests use the bounded in-memory API cache.
const PRELOAD = {
  featuredProducts: () => apiClient.get('/products/featured/list', { params: { limit: 6 } }),
  categories: () => apiClient.get('/products/categories/all'),
  brands: () => apiClient.get('/products/brands/all'),
  brandList: () => apiClient.get('/brands', { params: { limit: 50, isActive: true } }),
  gallery: () => apiClient.get('/media', { params: publicMediaParams() }),
  faqs: () => apiClient.get('/faqs', { params: { limit: 100 } }),
  faqCategories: () => apiClient.get('/faqs/categories/all'),
  testimonials: () => apiClient.get('/testimonials/approved', { params: { limit: 20 } }),
  siteSettings: () => apiClient.get('/site-settings', { _skipCache: true }),
}

const readPublicSettings = () => {
  try {
    const value = JSON.parse(document.getElementById('bsc-site-settings')?.textContent || '{}')
    return value && typeof value.siteName === 'string' ? value : {}
  } catch {
    return {}
  }
}
export const DataProvider = ({ children }) => {
  const [publicSettings] = useState(readPublicSettings)
  const [publicResources] = useState(readPublicBootstrap)
  const [cachedTheme] = useState(() => readSavedTheme())
  const [themeReady, setThemeReady] = useState(Boolean(publicSettings.theme || cachedTheme))
  const [data, setData] = useState(() => ({
    featuredProducts: Array.isArray(publicResources.featuredProducts)
      ? publicResources.featuredProducts
      : [],
    categories: mergeSiteSettings(publicSettings).categories.products,
    brands: [],
    brandList: Array.isArray(publicResources.brandList) ? publicResources.brandList : [],
    gallery: Array.isArray(publicResources.gallery) ? publicResources.gallery : [],
    faqs: [],
    faqCategories: [],
    testimonials: [],
    siteSettings: {
      ...mergeSiteSettings(publicSettings),
      theme: publicSettings.theme || cachedTheme || DEFAULT_SITE_SETTINGS.theme,
    },
  }))
  const [galleryPagination, setGalleryPagination] = useState(() =>
    normalizeGalleryPagination(
      publicResources.galleryPagination,
      1,
      publicResources.gallery?.length || 0,
    ),
  )
  const [galleryFilterMode, setGalleryFilterMode] = useState(() =>
    Array.isArray(publicResources.gallery)
      ? supportsPublicMediaFilters(publicResources.galleryPagination)
        ? 'server'
        : 'client'
      : 'unknown',
  )
  const [galleryReady, setGalleryReady] = useState(false)
  const [galleryPageLoading, setGalleryPageLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [secondaryLoading, setSecondaryLoading] = useState(true)
  const [error, setError] = useState(null)
  const [resourceErrors, setResourceErrors] = useState({})
  const [resourceLoading, setResourceLoading] = useState({})
  const isMountedRef = useRef(false)
  const preloadId = useRef(0)
  const galleryRequestId = useRef(0)

  const preloadData = useCallback(
    async ({ reuseBootstrap = false } = {}) => {
      const currentPreload = ++preloadId.current
      const galleryRequestAtStart = galleryRequestId.current
      setGalleryReady(false)
      setLoading(true)
      setSecondaryLoading(true)
      setError(null)
      setResourceErrors({})
      setResourceLoading(Object.fromEntries(Object.keys(PRELOAD).map((key) => [key, true])))
      const primary = new Set(['featuredProducts', 'categories', 'brands', 'siteSettings'])
      const secondary = new Set(['brandList', 'gallery', 'faqs', 'faqCategories', 'testimonials'])
      const fetchers = Object.fromEntries(
        Object.entries(PRELOAD).map(([key, fetcher]) => [
          key,
          reuseBootstrap && Array.isArray(publicResources[key])
            ? async () => ({
                data: {
                  data: publicResources[key],
                  ...(key === 'gallery' ? { pagination: publicResources.galleryPagination } : {}),
                },
              })
            : fetcher,
        ]),
      )
      await loadPublicResources(fetchers, (key, result) => {
        if (!isMountedRef.current || currentPreload !== preloadId.current) return
        if (key === 'gallery' && galleryRequestId.current !== galleryRequestAtStart) {
          setGalleryReady(true)
          secondary.delete(key)
          if (!secondary.size) setSecondaryLoading(false)
          return
        }
        const failure =
          result.status === 'rejected'
            ? result.reason?.message || 'Could not load this content.'
            : null
        if (key === 'gallery')
          setGalleryFilterMode(
            !failure && supportsPublicMediaFilters(result.value.data?.pagination)
              ? 'server'
              : 'client',
          )
        if (key === 'gallery') setGalleryReady(true)
        setResourceErrors((previous) => ({ ...previous, [key]: failure }))
        setResourceLoading((previous) => ({ ...previous, [key]: false }))
        if (!failure) {
          const value =
            key === 'siteSettings'
              ? mergeSiteSettings(result.value.data?.data)
              : getArrayData(result.value)
          if (key === 'gallery' && result.value.data?.pagination)
            setGalleryPagination(
              normalizeGalleryPagination(result.value.data.pagination, 1, value.length),
            )
          setData((previous) => ({
            ...previous,
            [key]:
              key === 'categories'
                ? [...new Set([...value, ...previous.siteSettings.categories.products])]
                : value,
            ...(key === 'siteSettings'
              ? { categories: [...new Set([...previous.categories, ...value.categories.products])] }
              : {}),
          }))
        }
        if (key === 'siteSettings') setThemeReady(true)
        primary.delete(key)
        secondary.delete(key)
        if (!primary.size) setLoading(false)
        if (!secondary.size) setSecondaryLoading(false)
      })
    },
    [publicResources],
  )

  // Refresh a single data type — always bypasses cache
  const refreshData = useCallback(async (dataType) => {
    const fetcher = FETCHERS[dataType]
    if (!fetcher) {
      console.warn(`Unknown data type: ${dataType}`)
      return
    }
    setResourceLoading((previous) => ({ ...previous, [dataType]: true }))
    try {
      const response = await fetcher()
      const items = getArrayData(response)
      setData((prev) => ({ ...prev, [dataType]: items }))
      if (dataType === 'gallery') {
        setGalleryReady(true)
        setGalleryFilterMode(
          supportsPublicMediaFilters(response.data?.pagination) ? 'server' : 'client',
        )
        setGalleryPagination(normalizeGalleryPagination(response.data?.pagination, 1, items.length))
      }
      setResourceErrors((previous) => ({ ...previous, [dataType]: null }))
    } catch (err) {
      setResourceErrors((previous) => ({ ...previous, [dataType]: err.message }))
    } finally {
      setResourceLoading((previous) => ({ ...previous, [dataType]: false }))
    }
  }, [])

  const filterGallery = useCallback(async (filters = {}) => {
    const requestId = ++galleryRequestId.current
    const params = publicMediaParams(filters)
    setGalleryPageLoading(false)
    setResourceLoading((previous) => ({ ...previous, gallery: true }))
    setResourceErrors((previous) => ({ ...previous, gallery: null }))
    setData((previous) => ({ ...previous, gallery: [] }))
    setGalleryPagination(normalizeGalleryPagination({ currentPage: 1, totalPages: 1 }))
    try {
      const response = await apiClient.get('/media', { params, _skipCache: true })
      if (requestId !== galleryRequestId.current) return false
      const items = getArrayData(response)
      setGalleryFilterMode(
        supportsPublicMediaFilters(response.data?.pagination) ? 'server' : 'client',
      )
      setData((previous) => ({ ...previous, gallery: items }))
      setGalleryPagination(normalizeGalleryPagination(response.data?.pagination, 1, items.length))
      return true
    } catch (err) {
      if (requestId === galleryRequestId.current)
        setResourceErrors((previous) => ({
          ...previous,
          gallery: err.message || 'Could not load this content.',
        }))
      return false
    } finally {
      if (requestId === galleryRequestId.current)
        setResourceLoading((previous) => ({ ...previous, gallery: false }))
    }
  }, [])

  const loadMoreGallery = useCallback(
    async (filters = {}) => {
      if (galleryPageLoading || !galleryPagination.hasMore) return false
      const requestId = ++galleryRequestId.current
      const page = galleryPagination.currentPage + 1
      setGalleryPageLoading(true)
      setResourceErrors((previous) => ({ ...previous, gallery: null }))
      try {
        const response = await apiClient.get('/media', {
          params: publicMediaParams(galleryFilterMode === 'server' ? filters : {}, page),
          _skipCache: true,
        })
        if (requestId !== galleryRequestId.current) return false
        const items = getArrayData(response)
        setData((previous) => {
          const existingIds = new Set(previous.gallery.map((item) => item._id).filter(Boolean))
          const nextItems = items.filter((item) => {
            if (!item._id) return true
            if (existingIds.has(item._id)) return false
            existingIds.add(item._id)
            return true
          })
          return {
            ...previous,
            gallery: [...previous.gallery, ...nextItems],
          }
        })
        setGalleryPagination(
          normalizeGalleryPagination(response.data?.pagination, page, items.length),
        )
        return true
      } catch (err) {
        if (requestId === galleryRequestId.current)
          setResourceErrors((previous) => ({
            ...previous,
            gallery: err.message || 'Could not load this content.',
          }))
        return false
      } finally {
        if (requestId === galleryRequestId.current) setGalleryPageLoading(false)
      }
    },
    [galleryPageLoading, galleryPagination, galleryFilterMode],
  )

  // Invalidate ALL cache + refresh ALL data — call this after any mutation
  const invalidateAndRefresh = useCallback(
    async (types) => {
      clearCache() // wipe entire axios cache instantly
      const keys = [
        ...new Set(
          (types || Object.keys(FETCHERS)).flatMap((key) =>
            key === 'products' ? ['featuredProducts', 'categories', 'brands'] : [key],
          ),
        ),
      ]
      await Promise.all(keys.map(refreshData))
    },
    [refreshData],
  )

  const clearCacheCtx = useCallback(() => clearCache(), [])

  const saveSiteSettings = useCallback(async (settings) => {
    const response = await apiClient.put('/site-settings', settings)
    const updatedSettings = mergeSiteSettings(response.data.data)
    clearCache()
    setData((prev) => ({
      ...prev,
      siteSettings: updatedSettings,
      categories: updatedSettings.categories.products,
      faqCategories: [...new Set([...prev.faqCategories, ...updatedSettings.categories.faqs])],
    }))
    return updatedSettings
  }, [])

  const refreshSiteSettings = useCallback(async () => {
    const response = await apiClient.get('/site-settings', { _skipCache: true })
    const updatedSettings = mergeSiteSettings(response.data.data)
    clearCache()
    setData((previous) => ({ ...previous, siteSettings: updatedSettings }))
    return updatedSettings
  }, [])

  const uploadSiteLogo = useCallback(async (file, revision) => {
    const response = await uploadFile('/site-settings/logo', file, undefined, {
      headers: { 'If-Match': String(revision) },
    })
    const updatedSettings = mergeSiteSettings(response.data.data)
    clearCache()
    setData((prev) => ({
      ...prev,
      siteSettings: updatedSettings,
    }))
    return updatedSettings
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    preloadData({ reuseBootstrap: true })

    return () => {
      isMountedRef.current = false
      preloadId.current += 1
    }
  }, [preloadData])

  useSiteDocument(data.siteSettings, themeReady)

  const catalogValue = useMemo(
    () => ({
      featuredProducts: data.featuredProducts,
      categories: data.categories,
      brands: data.brands,
      brandList: data.brandList,
      secondaryLoading,
      resourceErrors,
      resourceLoading,
      loading,
      error,
    }),
    [
      data.featuredProducts,
      data.categories,
      data.brands,
      data.brandList,
      secondaryLoading,
      resourceErrors,
      resourceLoading,
      loading,
      error,
    ],
  )

  const contentValue = useMemo(
    () => ({
      gallery: data.gallery,
      galleryPagination,
      galleryFilterMode,
      galleryReady,
      galleryPageLoading,
      faqs: data.faqs,
      faqCategories: data.faqCategories,
      testimonials: data.testimonials,
      resourceErrors,
      resourceLoading,
      loading,
      secondaryLoading,
      error,
    }),
    [
      data.gallery,
      galleryPagination,
      galleryFilterMode,
      galleryReady,
      galleryPageLoading,
      data.faqs,
      data.faqCategories,
      data.testimonials,
      resourceErrors,
      resourceLoading,
      loading,
      secondaryLoading,
      error,
    ],
  )

  const actionsValue = useMemo(
    () => ({
      preloadData,
      refreshData,
      filterGallery,
      loadMoreGallery,
      invalidateAndRefresh,
      clearCache: clearCacheCtx,
    }),
    [preloadData, refreshData, filterGallery, loadMoreGallery, invalidateAndRefresh, clearCacheCtx],
  )

  const siteSettingsValue = useMemo(
    () => ({
      siteSettings: data.siteSettings,
      themeReady,
      saveSiteSettings,
      refreshSiteSettings,
      uploadSiteLogo,
    }),
    [data.siteSettings, themeReady, saveSiteSettings, refreshSiteSettings, uploadSiteLogo],
  )

  return (
    <CatalogDataContext.Provider value={catalogValue}>
      <ContentDataContext.Provider value={contentValue}>
        <DataActionsContext.Provider value={actionsValue}>
          <SiteSettingsContext.Provider value={siteSettingsValue}>
            {children}
          </SiteSettingsContext.Provider>
        </DataActionsContext.Provider>
      </ContentDataContext.Provider>
    </CatalogDataContext.Provider>
  )
}

const useRequiredContext = (context, name) => {
  const value = useContext(context)
  if (!value) throw new Error(`${name} must be used within DataProvider`)
  return value
}

export const useCatalogData = () => useRequiredContext(CatalogDataContext, 'useCatalogData')
export const useContentData = () => useRequiredContext(ContentDataContext, 'useContentData')
export const useDataActions = () => useRequiredContext(DataActionsContext, 'useDataActions')
export const useSiteSettingsContext = () =>
  useRequiredContext(SiteSettingsContext, 'useSiteSettingsContext')
