import apiClient, { uploadFile } from './axios'
import { ENDPOINTS } from './endpoints'

const b = ENDPOINTS.blog

export const blogApi = {
  list: (params = {}) => apiClient.get(b.list, { params }),
  getBySlug: (slug) => apiClient.get(b.bySlug(slug)),
  sitemapData: () => apiClient.get(b.sitemap),

  // Admin
  adminList: (params = {}) => apiClient.get(b.adminList, { params }),
  adminGet: (id) => apiClient.get(b.adminDetail(id)),
  create: (data) => apiClient.post(b.create, data),
  update: (id, data) => apiClient.put(b.update(id), data),
  remove: (id) => apiClient.delete(b.delete(id)),
  uploadImage: (file, onProgress) => uploadFile('/blog/admin/upload-image', file, onProgress),
}
