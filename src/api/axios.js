import axios from 'axios'
import { isCacheableGet } from './cachePolicy'
import { API_BASE_URL } from './config'
import { readAuthValue, clearAuthValues } from '../utils/authStorage'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

const memoryCache = new Map()
const CACHE_TTL = 60 * 1000
let cacheVersion = 0
const cacheKey = (config) =>
  `${config.baseURL}:${config.url}?${JSON.stringify(config.params || {})}`

try {
  Object.keys(localStorage)
    .filter((key) => key.startsWith('bsc_cache_'))
    .forEach((key) => localStorage.removeItem(key))
} catch (error) {
  if (import.meta.env.DEV) console.warn('Could not clear legacy API storage:', error)
}

apiClient.interceptors.request.use((config) => {
  const token = readAuthValue('adminToken') || readAuthValue('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  config._cacheVersion = cacheVersion
  if (config._skipCache && config.method === 'get') {
    config.params = { ...config.params, _fresh: Date.now() }
  }
  if (isCacheableGet(config)) {
    const key = cacheKey(config)
    const cached = memoryCache.get(key)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      config._fromCache = true
      config.adapter = () =>
        Promise.resolve({
          data: cached.data,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          request: {},
        })
    } else {
      memoryCache.delete(key)
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => {
    if (
      isCacheableGet(response.config) &&
      response.status === 200 &&
      !response.config._fromCache &&
      response.config._cacheVersion === cacheVersion &&
      !/no-store|private/i.test(response.headers['cache-control'] || '')
    ) {
      if (memoryCache.size >= 100) memoryCache.delete(memoryCache.keys().next().value)
      memoryCache.set(cacheKey(response.config), { data: response.data, timestamp: Date.now() })
    }
    return response
  },
  (error) => {
    const { response } = error
    if (!response) {
      error.message =
        error.code === 'ECONNABORTED'
          ? 'The server took too long to respond. Please try again.'
          : 'Network error. Please check your internet connection.'
    } else if (response.status === 401) {
      error.message = response.data?.message || 'Session expired. Please login again.'
      clearCache()
      clearAuthValues()
      if (
        window.location.pathname.startsWith('/admin') &&
        !window.location.pathname.includes('/login')
      )
        window.location.href = '/admin/login'
    } else {
      error.message =
        response.data?.errors?.filter?.((item) => typeof item === 'string').join('; ') ||
        response.data?.message ||
        {
          403: 'You do not have permission to perform this action.',
          429: 'Too many requests. Please try again later.',
          500: 'Server error. Please try again later.',
        }[response.status] ||
        'An unexpected error occurred.'
    }
    return Promise.reject(error)
  },
)

export const clearCache = () => {
  cacheVersion += 1
  memoryCache.clear()
}

export const clearCacheEntry = (url) => {
  cacheVersion += 1
  for (const key of memoryCache.keys()) {
    if (key.includes(`:${url}?`) || key.includes(`:${url}/`)) memoryCache.delete(key)
  }
}

export const uploadFile = async (url, file, onProgress, options = {}) => {
  const formData = new FormData()
  formData.append('image', file)
  return apiClient.post(url, formData, {
    ...options,
    headers: { 'Content-Type': 'multipart/form-data', ...options.headers },
    onUploadProgress: onProgress
      ? (event) => {
          if (event.total) onProgress(Math.round((event.loaded * 100) / event.total))
        }
      : undefined,
  })
}

export default apiClient
