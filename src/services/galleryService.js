import axios from '../api/axios'
export const getAllGalleryImages = async (params = {}, config = {}) =>
  (await axios.get('/media/admin', { params, ...config, _skipCache: true })).data
export const getGalleryImageById = async (id) =>
  (await axios.get(`/media/admin/${id}`, { _skipCache: true })).data
export const getMediaUploadPolicy = async () =>
  (await axios.get('/media/upload-policy', { _skipCache: true })).data.data
const uploadConfig = (onProgress) => ({
  headers: { 'Content-Type': 'multipart/form-data' },
  timeout: 15 * 60 * 1000,
  onUploadProgress: (event) => {
    if (event.total && onProgress)
      onProgress(Math.min(100, Math.round((event.loaded * 100) / event.total)))
  },
})
export const createGalleryImage = async (data, onProgress) =>
  (await axios.post('/media', data, uploadConfig(onProgress))).data
export const updateGalleryImage = async (id, data, onProgress) =>
  (await axios.put(`/media/${id}`, data, uploadConfig(onProgress))).data
export const deleteGalleryImage = async (id) => (await axios.delete(`/media/${id}`)).data
