import axios, { clearCache } from '../api/axios'
import { readAuthValue, clearAuthValues } from '../utils/authStorage'

/**
 * Auth Service
 * Handles authentication API calls
 */

/**
 * Login admin
 */
export const login = async (credentials) => {
  const response = await axios.post('/auth/login', credentials)

  if (response.data.success && response.data.data.token) {
    clearCache()
    localStorage.removeItem('token')
    // Store token and admin info
    localStorage.setItem('adminToken', response.data.data.token)
    localStorage.setItem('adminUser', JSON.stringify(response.data.data.admin))
  }

  return response.data
}

/**
 * Logout admin
 */
export const logout = () => {
  clearCache()
  clearAuthValues()
  if ('caches' in window) window.caches.delete('api-cache').catch(() => {})
}

/**
 * Get current admin
 */
export const getMe = async () => {
  const response = await axios.get('/auth/me')
  return response.data
}

/**
 * Update password
 */
export const updatePassword = async (passwords) => {
  const response = await axios.put('/auth/password', passwords)
  if (response.data.data?.token) {
    localStorage.removeItem('token')
    localStorage.setItem('adminToken', response.data.data.token)
    clearCache()
  }
  return response.data
}

/**
 * Update the current admin's profile and optional image.
 */
export const updateProfile = async ({ fullName, email, image }) => {
  const payload = image ? new FormData() : { fullName, email }
  if (image) {
    payload.append('fullName', fullName)
    payload.append('email', email)
    payload.append('image', image)
  }

  const response = await axios.put(
    '/auth/profile',
    payload,
    image ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined,
  )
  const admin = response.data.data
  localStorage.setItem('adminUser', JSON.stringify(admin))
  window.dispatchEvent(new Event('admin-profile-updated'))
  return admin
}

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  const token = readAuthValue('adminToken')
  return !!token
}

/**
 * Get stored token
 */
export const getToken = () => {
  return readAuthValue('adminToken')
}

/**
 * Get stored admin user
 */
export const getAdminUser = () => {
  const user = readAuthValue('adminUser')
  if (!user) return null
  try {
    return JSON.parse(user)
  } catch {
    clearAuthValues()
    return null
  }
}

/**
 * Create new admin (superadmin only)
 */
export const createAdmin = async (adminData) => {
  const response = await axios.post('/auth/admin', adminData)
  return response.data
}

/**
 * Get all admins (superadmin only)
 */
export const getAllAdmins = async () => {
  const response = await axios.get('/auth/admins')
  return response.data
}

/**
 * Update admin status (superadmin only)
 */
export const updateAdminStatus = async (id, status) => {
  const response = await axios.put(`/auth/admin/${id}/status`, status)
  return response.data
}
