import AdminTable from '../../../components/admin/AdminTable'
import AdminLoading from '../../../components/admin/AdminLoading'
import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaImage,
  FaEye,
  FaEyeSlash,
  FaExclamationTriangle,
} from 'react-icons/fa'
import { toast } from '../../../i18n/localizedToast'
import { getAllGalleryImages, deleteGalleryImage } from '../../../services/galleryService'
import { useDataActions } from '../../../contexts/DataContext'
import { useSiteSettings } from '../../../hooks/useSiteSettings'

const GalleryList = () => {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const { invalidateAndRefresh } = useDataActions()
  const siteSettings = useSiteSettings()

  useEffect(() => {
    fetchImages()
  }, [])

  const fetchImages = async () => {
    try {
      setLoading(true)
      const response = await getAllGalleryImages({}, { _skipCache: true })
      setImages(response.data || [])
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch media')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    const id = confirmDelete
    setConfirmDelete(null)
    try {
      await deleteGalleryImage(id)
      toast.success('Media deleted successfully')
      await invalidateAndRefresh(['gallery'])
      setImages((prev) => prev.filter((img) => img._id !== id))
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete media')
    }
  }

  const filteredImages = images.filter((img) => {
    if (filter === 'all') return true
    if (filter === 'image' || filter === 'video') return (img.mediaType || 'image') === filter
    if (filter === 'active') return img.isActive
    if (filter === 'inactive') return !img.isActive
    return img.category === filter
  })

  const categories = siteSettings.categories.gallery

  if (loading) {
    return <AdminLoading />
  }

  return (
    <div>
      {/* Inline Delete Confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <FaExclamationTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="font-semibold text-primary">
                  <T>Delete Media</T>
                </h3>
                <p className="text-sm text-primary-300">
                  <T>This action cannot be undone.</T>
                </p>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="btn-secondary text-sm py-2 px-4"
              >
                <T>Cancel</T>
              </button>
              <button onClick={handleDelete} className="admin-action admin-action-danger">
                <T>Delete</T>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary">
            <T>Media Management</T>
          </h1>
          <p className="text-primary-300 mt-1">
            <T>Manage photos and server-hosted videos</T>
          </p>
        </div>
        <Link to="/admin/media/new" className="btn-primary flex items-center gap-2">
          <FaPlus />
          <T> Upload Media</T>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-card p-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-primary text-white'
                : 'bg-surface text-primary-300 hover:bg-primary-700'
            }`}
          >
            <T>All (</T>
            <T>{images.length}</T>)
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'active'
                ? 'bg-primary text-white'
                : 'bg-surface text-primary-300 hover:bg-primary-700'
            }`}
          >
            <T>Active (</T>
            {images.filter((i) => i.isActive).length})
          </button>
          <button
            onClick={() => setFilter('inactive')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'inactive'
                ? 'bg-primary text-white'
                : 'bg-surface text-primary-300 hover:bg-primary-700'
            }`}
          >
            <T>Inactive (</T>
            {images.filter((i) => !i.isActive).length})
          </button>
          {['image', 'video'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              aria-pressed={filter === type}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${filter === type ? 'bg-primary text-white' : 'bg-surface text-primary-300'}`}
            >
              <T>{type === 'video' ? 'Videos' : 'Photos'}</T> (
              {images.filter((item) => (item.mediaType || 'image') === type).length})
            </button>
          ))}
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === cat
                  ? 'bg-primary text-white'
                  : 'bg-surface text-primary-300 hover:bg-primary-700'
              }`}
            >
              <T>{cat}</T> ({images.filter((i) => i.category === cat).length})
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      {filteredImages.length === 0 ? (
        <div className="bg-white rounded-lg shadow-card p-12 text-center">
          <FaImage className="w-16 h-16 text-primary-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-primary mb-2">
            <T>No Media Found</T>
          </h3>
          <p className="text-primary-300 mb-6">
            <T>Upload your first photo or video</T>
          </p>
          <Link to="/admin/media/new" className="btn-primary inline-flex items-center gap-2">
            <FaPlus />
            <T> Upload Media</T>
          </Link>
        </div>
      ) : (
        <AdminTable headers={['Preview', 'Media', 'Actions']}>
          {filteredImages.map((image) => (
            <tr key={image._id}>
              <td>
                <div className="relative h-24 w-36">
                  {image.mediaType === 'video' ? (
                    <Localized
                      as="video"
                      src={image.video}
                      poster={image.poster || undefined}
                      controls
                      playsInline
                      preload="none"
                      aria-label={image.title}
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <Localized
                      as="img"
                      src={image.image}
                      alt={image.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute top-2 right-2 flex gap-2">
                    {image.isActive ? (
                      <span className="admin-status-badge bg-green-100 text-green-700">
                        <FaEye />
                        <T> Active</T>
                      </span>
                    ) : (
                      <span className="bg-gray-500 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                        <FaEyeSlash />
                        <T> Inactive</T>
                      </span>
                    )}
                  </div>
                </div>
              </td>
              <td>
                <div>
                  <h3 className="font-semibold text-primary mb-1 truncate">
                    <T>{image.title}</T>
                  </h3>
                  <p className="text-sm text-primary-300 mb-2">
                    <T>{image.mediaType === 'video' ? 'Video' : 'Photo'}</T> ·{' '}
                    <T>{image.category}</T>
                    <T>
                      {image.fileSize ? ` · ${(image.fileSize / 1024 / 1024).toFixed(1)}MB` : ''}
                    </T>
                  </p>
                  {image.description && (
                    <p className="text-sm text-primary-300 mb-3 line-clamp-2">
                      <T>{image.description}</T>
                    </p>
                  )}
                </div>
              </td>
              <td>
                <div className="flex gap-2">
                  <Link
                    to={`/admin/media/edit/${image._id}`}
                    className="admin-action admin-action-edit"
                  >
                    <FaEdit />
                    <T> Edit</T>
                  </Link>
                  <button
                    onClick={() => setConfirmDelete(image._id)}
                    className="admin-action admin-action-danger"
                  >
                    <FaTrash />
                    <T> Delete</T>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  )
}

export default GalleryList
