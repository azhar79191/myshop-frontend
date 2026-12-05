import AdminTable from '../../../components/admin/AdminTable'
import AdminLoading from '../../../components/admin/AdminLoading'
import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaPlus, FaEdit, FaTrash, FaSearch, FaExclamationTriangle } from 'react-icons/fa'
import { toast } from '../../../i18n/localizedToast'
import SEO from '../../../components/common/SEO'
import { useFetch } from '../../../hooks/useFetch'
import { useDataActions, useContentData } from '../../../contexts/DataContext'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import Spinner from '../../../components/loaders/Spinner'
import AdminSelect from '../../../components/admin/AdminSelect'
import apiClient from '../../../api/axios'
import ENDPOINTS from '../../../api/endpoints'

const FAQList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const { invalidateAndRefresh } = useDataActions()
  const { faqCategories } = useContentData()
  const siteSettings = useSiteSettings()

  const { data, loading, refetch } = useFetch('/faqs', {
    params: { search: searchTerm, category: selectedCategory },
    _skipCache: true,
  })

  const faqs = data?.data || []
  const categories = [...new Set([...(faqCategories || []), ...siteSettings.categories.faqs])]

  const handleDelete = async () => {
    if (!confirmDelete) return
    const id = confirmDelete
    setConfirmDelete(null)
    setDeleting(id)
    try {
      await apiClient.delete(ENDPOINTS.faqs.delete(id))
      toast.success('FAQ deleted successfully')
      await invalidateAndRefresh(['faqs', 'faqCategories'])
      refetch()
    } catch (error) {
      toast.error(error.message || 'Failed to delete FAQ')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <>
      <SEO title="Manage FAQs" noIndex />

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <FaExclamationTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="font-semibold text-primary">
                  <T>Delete FAQ</T>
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

      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary mb-2">
              <T>FAQs</T>
            </h1>
            <p className="text-primary-300">
              <T>Manage frequently asked questions</T>
            </p>
          </div>
          <Link to="/admin/faqs/new" className="btn-primary">
            <FaPlus className="w-4 h-4 mr-2" />
            <T>Add FAQ</T>
          </Link>
        </header>

        <section className="bg-white rounded-xl p-6 shadow-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-300 w-4 h-4" />
              <Localized
                as="input"
                type="text"
                placeholder="Search FAQs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
              />
            </div>
            <AdminSelect
              id="faq-category-filter"
              value={selectedCategory}
              onChange={setSelectedCategory}
              className="w-full"
              options={[
                { value: '', label: 'All Categories' },
                ...categories.map((cat) => ({ value: cat, label: cat })),
              ]}
            />
          </div>
        </section>

        <section className="admin-table-shell">
          {loading ? (
            <AdminLoading />
          ) : faqs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-primary-300 mb-4">
                <T>No FAQs found</T>
              </p>
              <Link to="/admin/faqs/new" className="btn-primary">
                <FaPlus className="w-4 h-4 mr-2" />
                <T>Add Your First FAQ</T>
              </Link>
            </div>
          ) : (
            <AdminTable headers={['Question and answer', 'Actions']}>
              {faqs.map((faq) => (
                <tr key={faq._id}>
                  <td>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="font-semibold text-primary">
                          <T>{faq.question}</T>
                        </h3>
                        <span className="admin-status-badge bg-gold/10 text-gold">
                          <T>{faq.category}</T>
                        </span>
                      </div>
                      <p className="text-primary-300 text-sm line-clamp-2">
                        <T>{faq.answer}</T>
                      </p>
                      <p className="text-primary-300 text-xs mt-1">
                        <T>Order: </T>
                        <T>{faq.order || 0}</T>
                      </p>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Localized
                        as={Link}
                        to={`/admin/faqs/${faq._id}/edit`}
                        className="admin-action admin-action-icon admin-action-edit"
                        title="Edit"
                      >
                        <FaEdit className="w-4 h-4" />
                      </Localized>
                      <Localized
                        as="button"
                        onClick={() => setConfirmDelete(faq._id)}
                        disabled={deleting === faq._id}
                        className="admin-action admin-action-icon admin-action-danger disabled:opacity-50"
                        title="Delete"
                      >
                        {deleting === faq._id ? (
                          <Spinner size="sm" />
                        ) : (
                          <FaTrash className="w-4 h-4" />
                        )}
                      </Localized>
                    </div>
                  </td>
                </tr>
              ))}
            </AdminTable>
          )}
        </section>
      </div>
    </>
  )
}

export default FAQList
