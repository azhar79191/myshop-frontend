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
  FaGlobe,
  FaEye,
  FaEyeSlash,
  FaExclamationTriangle,
} from 'react-icons/fa'
import { toast } from '../../../i18n/localizedToast'
import { getAllBrands, deleteBrand } from '../../../services/brandService'
import { useDataActions } from '../../../contexts/DataContext'

const BrandList = () => {
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const { invalidateAndRefresh } = useDataActions()

  useEffect(() => {
    fetchBrands()
  }, [])

  const fetchBrands = async () => {
    try {
      setLoading(true)
      const response = await getAllBrands({}, { _skipCache: true })
      setBrands(response.data || [])
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch brands')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    const id = confirmDelete
    setConfirmDelete(null)
    try {
      await deleteBrand(id)
      toast.success('Brand deleted successfully')
      await invalidateAndRefresh(['brands', 'brandList'])
      setBrands((prev) => prev.filter((b) => b._id !== id))
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete brand')
    }
  }

  const filteredBrands = brands.filter((brand) => {
    if (filter === 'all') return true
    if (filter === 'active') return brand.isActive
    if (filter === 'inactive') return !brand.isActive
    return true
  })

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
                  <T>Delete Brand</T>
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
            <T>Brand Management</T>
          </h1>
          <p className="text-primary-300 mt-1">
            <T>Manage brand partners</T>
          </p>
        </div>
        <Link to="/admin/brands/new" className="btn-primary flex items-center gap-2">
          <FaPlus />
          <T> Add New Brand</T>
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
            <T>{brands.length}</T>)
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
            {brands.filter((b) => b.isActive).length})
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
            {brands.filter((b) => !b.isActive).length})
          </button>
        </div>
      </div>

      {/* Brands Grid */}
      {filteredBrands.length === 0 ? (
        <div className="bg-white rounded-lg shadow-card p-12 text-center">
          <FaGlobe className="w-16 h-16 text-primary-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-primary mb-2">
            <T>No Brands Found</T>
          </h3>
          <p className="text-primary-300 mb-6">
            <T>Start by adding your first brand</T>
          </p>
          <Link to="/admin/brands/new" className="btn-primary inline-flex items-center gap-2">
            <FaPlus />
            <T> Add Brand</T>
          </Link>
        </div>
      ) : (
        <AdminTable headers={['Logo', 'Brand', 'Actions']}>
          {filteredBrands.map((brand) => (
            <tr key={brand._id}>
              <td>
                <div className="relative h-24 w-36 bg-surface flex items-center justify-center p-4">
                  <Localized
                    as="img"
                    src={brand.logo}
                    alt={brand.name}
                    className="max-w-full max-h-full object-contain"
                  />
                  <div className="absolute top-2 right-2">
                    {brand.isActive ? (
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
                    <T>{brand.name}</T>
                  </h3>
                  {brand.country && (
                    <p className="text-sm text-primary-300 mb-2">
                      <T>{brand.country}</T>
                    </p>
                  )}
                  {brand.description && (
                    <p className="text-sm text-primary-300 mb-3 line-clamp-2">
                      <T>{brand.description}</T>
                    </p>
                  )}
                  {brand.website && (
                    <a
                      href={brand.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gold hover:underline mb-3 block truncate"
                    >
                      <T>{brand.website}</T>
                    </a>
                  )}
                </div>
              </td>
              <td>
                <div className="flex gap-2 mt-3">
                  <Link
                    to={`/admin/brands/edit/${brand._id}`}
                    className="admin-action admin-action-edit"
                  >
                    <FaEdit />
                    <T> Edit</T>
                  </Link>
                  <button
                    onClick={() => setConfirmDelete(brand._id)}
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

export default BrandList
