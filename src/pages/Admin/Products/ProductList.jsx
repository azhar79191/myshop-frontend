import AdminLoading from '../../../components/admin/AdminLoading'
import { getStockStatusColor } from '../../../utils/helpers'
import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { useState, useEffect, useCallback, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, Funnel, TriangleAlert } from 'lucide-react'
import { toast } from '../../../i18n/localizedToast'
import SEO from '../../../components/common/SEO'
import { useDataActions } from '../../../contexts/DataContext'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import Spinner from '../../../components/loaders/Spinner'
import apiClient from '../../../api/axios'
import ENDPOINTS from '../../../api/endpoints'
import Modal from '../../../components/ui/Modal'
import AdminSelect from '../../../components/admin/AdminSelect'
import Pagination from '../../Products/components/Pagination'

const ProductList = () => {
  const { invalidateAndRefresh } = useDataActions()
  const siteSettings = useSiteSettings()
  const [params, setParams] = useSearchParams()
  const attention = ['low-stock', 'missing-details'].includes(params.get('attention'))
    ? params.get('attention')
    : ''
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null) // { id, name }
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ totalPages: 0 })
  const requestId = useRef(0)

  const categories = siteSettings.categories.products

  const fetchProducts = useCallback(async () => {
    const currentRequest = ++requestId.current
    setLoading(true)
    try {
      const params = { limit: 20, page, attention }
      if (searchTerm) params.search = searchTerm
      if (selectedCategory) params.category = selectedCategory
      const res = await apiClient.get('/products/admin/list', { params, _skipCache: true })
      if (currentRequest !== requestId.current) return
      if (page > Math.max(1, res.data.pagination.totalPages)) {
        setPage(Math.max(1, res.data.pagination.totalPages))
        return
      }
      setProducts(res.data.data || [])
      setPagination(res.data.pagination)
    } catch {
      if (currentRequest === requestId.current) toast.error('Failed to load products')
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }, [searchTerm, selectedCategory, page, attention])

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 250)
    return () => {
      clearTimeout(timer)
      requestId.current += 1
    }
  }, [fetchProducts])

  const handleDelete = async () => {
    if (!confirmDelete) return
    const { id } = confirmDelete
    setConfirmDelete(null)
    setDeleting(id)
    try {
      await apiClient.delete(ENDPOINTS.products.delete(id))
      toast.success('Product deleted successfully')
      await invalidateAndRefresh(['products', 'featuredProducts'])
      await fetchProducts()
    } catch (error) {
      toast.error(error.message || 'Failed to delete product')
    } finally {
      setDeleting(null)
    }
  }

  const getMinPrice = (product) => {
    if (product.sizes?.length > 0) {
      return Math.min(...product.sizes.map((s) => s.price))
    }
    return product.price || 0
  }

  return (
    <>
      <SEO title="Manage Products" noIndex />

      {/* Inline Delete Confirm Dialog */}
      {confirmDelete && (
        <Modal
          open={Boolean(confirmDelete)}
          onClose={() => setConfirmDelete(null)}
          title="Delete Product"
        >
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <TriangleAlert className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="font-semibold text-primary">
                  <T>Delete Product</T>
                </h3>
                <p className="text-sm text-primary-300">
                  <T>Are you sure you want to delete &quot;</T>
                  <T>{confirmDelete.name}</T>&quot;?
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
        </Modal>
      )}

      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary mb-2">
              <T>Products</T>
            </h1>
            <p className="text-primary-300">
              <T>Manage your product catalog</T>
            </p>
          </div>
          <Link to="/admin/products/new" className="btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            <T>Add Product</T>
          </Link>
        </header>

        {attention && (
          <div className="workflow-card">
            <p>
              <T>{attention === 'low-stock' ? 'Low stock products' : 'Missing product details'}</T>
            </p>
            <button
              type="button"
              onClick={() => {
                setParams((previous) => {
                  const next = new URLSearchParams(previous)
                  next.delete('attention')
                  return next
                })
                setPage(1)
              }}
            >
              <T>Clear filters</T>
            </button>
          </div>
        )}
        {/* Filters */}
        <section className="bg-white rounded-xl p-6 shadow-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-300 w-4 h-4" />
              <Localized
                as="input"
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value)
                  setPage(1)
                }}
                className="w-full pl-10 pr-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
              />
            </div>
            <div className="relative">
              <Funnel className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-300 w-4 h-4" />
              <AdminSelect
                id="product-category-filter"
                value={selectedCategory}
                onChange={(category) => {
                  setSelectedCategory(category)
                  setPage(1)
                }}
                className="w-full"
                options={[
                  { value: '', label: 'All Categories' },
                  ...categories.map((cat) => ({ value: cat, label: cat })),
                ]}
              />
            </div>
          </div>
        </section>

        {/* Table */}
        <section className="admin-table-shell">
          {loading ? (
            <AdminLoading />
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-primary-300 mb-4">
                <T>No products found</T>
              </p>
              <Link to="/admin/products/new" className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                <T>Add Your First Product</T>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table w-full">
                <thead className="bg-surface border-b border-primary-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                      <T>Image</T>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                      <T>Name</T>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                      <T>Category</T>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                      <T>Brand</T>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                      <T>Price</T>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                      <T>Stock</T>
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-primary">
                      <T>Actions</T>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-100">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-surface transition-colors">
                      <td className="px-6 py-4">
                        <Localized
                          as="img"
                          src={product.image || '/favicon.svg'}
                          alt={product.name}
                          className="admin-product-image w-14 h-14 rounded-lg object-contain bg-surface"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-primary">
                          <T>{product.name}</T>
                        </p>
                        {product.featured && (
                          <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-gold/10 text-gold rounded-full">
                            <T>Featured</T>
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-primary-300 text-sm">
                        <T>{product.category}</T>
                      </td>
                      <td className="px-6 py-4 text-primary-300 text-sm">
                        <T>{product.brand}</T>
                      </td>
                      <td className="px-6 py-4 text-primary-300 text-sm">
                        <T>PKR </T>
                        {getMinPrice(product).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`admin-status-badge admin-stock-pill ${getStockStatusColor(
                            product.stockStatus,
                          )}`}
                        >
                          <T>{product.stockStatus || 'Unknown'}</T>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Localized
                            as={Link}
                            to={`/admin/products/${product._id}/edit`}
                            className="admin-action admin-action-icon admin-action-edit"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </Localized>
                          <Localized
                            as="button"
                            onClick={() =>
                              setConfirmDelete({ id: product._id, name: product.name })
                            }
                            disabled={deleting === product._id}
                            className="admin-action admin-action-icon admin-action-danger disabled:opacity-50"
                            title="Delete"
                          >
                            {deleting === product._id ? (
                              <Spinner size="sm" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Localized>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        {!loading && <Pagination pagination={pagination} handlePageChange={setPage} />}
      </div>
    </>
  )
}

export default ProductList
