import apiClient, { uploadFile } from './axios'
import { ENDPOINTS } from './endpoints'

const b = ENDPOINTS.blog

export const blogApi = {
  list: (params = {}, config = {}) => apiClient.get(b.list, { ...config, params }),
  getBySlug: (slug, config = {}) => apiClient.get(b.bySlug(slug), config),
  sitemapData: () => apiClient.get(b.sitemap),

  // Admin
  adminList: (params = {}) => apiClient.get(b.adminList, { params }),
  adminGet: (id) => apiClient.get(b.adminDetail(id)),
  create: (data) => apiClient.post(b.create, data),
  update: (id, data) => apiClient.put(b.update(id), data),
  remove: (id) => apiClient.delete(b.delete(id)),
  uploadImage: (file, onProgress) => uploadFile('/blog/admin/upload-image', file, onProgress),
}
