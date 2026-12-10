import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Localized, T } from '../../../i18n/Language'
import AdminTable from '../../../components/admin/AdminTable'
import AdminLoading from '../../../components/admin/AdminLoading'
import AdminSelect from '../../../components/admin/AdminSelect'
import Spinner from '../../../components/loaders/Spinner'
import SEO from '../../../components/common/SEO'
import { blogApi } from '../../../api/blogApi'
import { BLOG_CATEGORIES } from '../../../data/blogData'
import { toast } from '../../../i18n/localizedToast'
import { FaPlus, FaEdit, FaTrash, FaEye, FaExclamationTriangle } from 'react-icons/fa'

const STATUS_COLORS = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-yellow-100 text-yellow-700',
}

export default function BlogList() {
  const [articles, setArticles] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const fetchArticles = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 20 }
      if (statusFilter) params.status = statusFilter
      if (categoryFilter) params.category = categoryFilter
      const res = await blogApi.adminList(params)
      setArticles(res.data.data || [])
      setPagination(res.data.pagination || null)
    } catch {
      toast.error('Failed to load articles')
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, categoryFilter])

  useEffect(() => { fetchArticles() }, [fetchArticles])

  const handleDelete = async () => {
    if (!confirmDelete) return
    const id = confirmDelete
    setConfirmDelete(null)
    setDeleting(id)
    try {
      await blogApi.remove(id)
      toast.success('Article deleted')
      fetchArticles()
    } catch (err) {
      toast.error(err.message || 'Failed to delete article')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <>
      <SEO title="Manage Blog Articles" noIndex />

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <FaExclamationTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="font-semibold text-primary"><T>Delete Article</T></h3>
                <p className="text-sm text-primary-300"><T>This action cannot be undone.</T></p>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary text-sm py-2 px-4"><T>Cancel</T></button>
              <button onClick={handleDelete} className="admin-action admin-action-danger"><T>Delete</T></button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary mb-2"><T>Blog Articles</T></h1>
            <p className="text-primary-300"><T>Manage Agriculture Knowledge Hub articles</T></p>
          </div>
          <Link to="/admin/blog/new" className="btn-primary">
            <FaPlus className="w-4 h-4 mr-2" /><T>New Article</T>
          </Link>
        </header>

        <section className="bg-white rounded-xl p-4 shadow-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminSelect
              id="status-filter"
              value={statusFilter}
              onChange={(v) => { setStatusFilter(v); setPage(1) }}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
              ]}
            />
            <AdminSelect
              id="category-filter"
              value={categoryFilter}
              onChange={(v) => { setCategoryFilter(v); setPage(1) }}
              options={[
                { value: '', label: 'All Categories' },
                ...BLOG_CATEGORIES.map((c) => ({ value: c.slug, label: c.label })),
              ]}
            />
          </div>
        </section>

        <section className="admin-table-shell">
          {loading ? (
            <AdminLoading />
          ) : articles.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-primary-300 mb-4"><T>No articles found</T></p>
              <Link to="/admin/blog/new" className="btn-primary">
                <FaPlus className="w-4 h-4 mr-2" /><T>Write First Article</T>
              </Link>
            </div>
          ) : (
            <AdminTable headers={['Article', 'Category', 'Status', 'Published', 'Actions']}>
              {articles.map((article) => (
                <tr key={article._id}>
                  <td>
                    <div>
                      <p className="font-semibold text-primary text-sm">{article.title}</p>
                      <p className="text-xs text-primary-300 mt-0.5">/blog/{article.slug}</p>
                    </div>
                  </td>
                  <td>
                    <span className="text-sm text-primary-300">
                      {BLOG_CATEGORIES.find((c) => c.slug === article.category)?.label || article.category}
                    </span>
                  </td>
                  <td>
                    <span className={`admin-status-badge ${STATUS_COLORS[article.status] || ''}`}>
                      {article.status}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs text-primary-300">
                      {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('en-PK') : '—'}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {article.status === 'published' && (
                        <Localized
                          as="a"
                          href={`/blog/${article.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-action admin-action-icon"
                          title="View live"
                        >
                          <FaEye className="w-4 h-4" />
                        </Localized>
                      )}
                      <Localized
                        as={Link}
                        to={`/admin/blog/${article._id}/edit`}
                        className="admin-action admin-action-icon admin-action-edit"
                        title="Edit"
                      >
                        <FaEdit className="w-4 h-4" />
                      </Localized>
                      <Localized
                        as="button"
                        onClick={() => setConfirmDelete(article._id)}
                        disabled={deleting === article._id}
                        className="admin-action admin-action-icon admin-action-danger disabled:opacity-50"
                        title="Delete"
                      >
                        {deleting === article._id ? <Spinner size="sm" /> : <FaTrash className="w-4 h-4" />}
                      </Localized>
                    </div>
                  </td>
                </tr>
              ))}
            </AdminTable>
          )}
        </section>

        {pagination && pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2">
            <button type="button" className="btn-secondary text-sm py-1.5 px-3" onClick={() => setPage((p) => p - 1)} disabled={!pagination.hasPrevPage}>← Prev</button>
            <span className="text-sm text-primary-300 self-center">Page {page} of {pagination.totalPages}</span>
            <button type="button" className="btn-secondary text-sm py-1.5 px-3" onClick={() => setPage((p) => p + 1)} disabled={!pagination.hasNextPage}>Next →</button>
          </div>
        )}
      </div>
    </>
  )
}
