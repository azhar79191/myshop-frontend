import AdminLoading from '../../../components/admin/AdminLoading'
import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FaSave, FaTimes } from 'react-icons/fa'
import { toast } from '../../../i18n/localizedToast'
import SEO from '../../../components/common/SEO'
import Spinner from '../../../components/loaders/Spinner'
import AdminSelect from '../../../components/admin/AdminSelect'
import apiClient from '../../../api/axios'
import ENDPOINTS from '../../../api/endpoints'
import { useDataActions } from '../../../contexts/DataContext'
import { useSiteSettings } from '../../../hooks/useSiteSettings'

/**
 * Admin FAQ Form
 * Create or edit FAQs
 */
const FAQForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const { invalidateAndRefresh } = useDataActions()
  const siteSettings = useSiteSettings()

  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    category: '',
    order: 0,
  })

  const categories = siteSettings.categories.faqs

  const fetchFAQ = useCallback(async () => {
    setLoading(true)
    try {
      const response = await apiClient.get(ENDPOINTS.faqs.adminDetail(id))
      const faq = response.data.data
      setFormData({
        question: faq.question || '',
        answer: faq.answer || '',
        category: faq.category || '',
        order: faq.order || 0,
      })
    } catch (error) {
      toast.error('Failed to load FAQ')
      navigate('/admin/faqs')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => {
    if (isEdit) {
      fetchFAQ()
    }
  }, [fetchFAQ, isEdit])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast.error('Please enter a question and answer.')
      return
    }
    if (!formData.category) {
      toast.error('Please select an FAQ category.')
      return
    }
    const order = formData.order === '' ? 0 : Number(formData.order)
    if (!Number.isSafeInteger(order) || order < 0) {
      toast.error('Display order must be a whole number of zero or more.')
      return
    }
    setLoading(true)

    try {
      const payload = {
        ...formData,
        question: formData.question.trim(),
        answer: formData.answer.trim(),
        order,
      }

      if (isEdit) {
        await apiClient.put(ENDPOINTS.faqs.update(id), payload)
        toast.success('FAQ updated successfully')
      } else {
        await apiClient.post(ENDPOINTS.faqs.create, payload)
        toast.success('FAQ created successfully')
      }

      await invalidateAndRefresh(['faqs', 'faqCategories'])
      navigate('/admin/faqs')
    } catch (error) {
      toast.error(error.message || 'Failed to save FAQ')
    } finally {
      setLoading(false)
    }
  }

  if (loading && isEdit) {
    return <AdminLoading />
  }

  return (
    <>
      <SEO title={isEdit ? 'Edit FAQ' : 'Add FAQ'} noIndex />

      <div className="max-w-3xl">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-3xl font-display font-bold text-primary mb-2">
            <T>{isEdit ? 'Edit FAQ' : 'Add New FAQ'}</T>
          </h1>
          <p className="text-primary-300">
            <T>{isEdit ? 'Update FAQ information' : 'Fill in the details to create a new FAQ'}</T>
          </p>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-card space-y-6">
          <div>
            <label htmlFor="question" className="block text-sm font-medium text-primary mb-2">
              <T>Question *</T>
            </label>
            <Localized
              as="input"
              type="text"
              id="question"
              name="question"
              maxLength={500}
              value={formData.question}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
              placeholder="e.g., What are your delivery charges?"
            />
          </div>

          <div>
            <label htmlFor="answer" className="block text-sm font-medium text-primary mb-2">
              <T>Answer *</T>
            </label>
            <Localized
              as="textarea"
              id="answer"
              name="answer"
              maxLength={3000}
              value={formData.answer}
              onChange={handleChange}
              required
              rows="6"
              className="w-full px-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
              placeholder="Provide a detailed answer..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-primary mb-2">
                <T>Category *</T>
              </label>
              <AdminSelect
                id="category"
                name="category"
                value={formData.category}
                onChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
                className="w-full"
                placeholder="Select Category"
                options={[
                  { value: '', label: 'Select Category' },
                  ...categories.map((cat) => ({ value: cat, label: cat })),
                ]}
              />
            </div>

            <div>
              <label htmlFor="order" className="block text-sm font-medium text-primary mb-2">
                <T>Display Order</T>
              </label>
              <Localized
                as="input"
                type="number"
                id="order"
                name="order"
                value={formData.order}
                onChange={handleChange}
                min="0"
                step="1"
                className="w-full px-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                placeholder="0"
              />
              <p className="text-xs text-primary-300 mt-1">
                <T>Lower numbers appear first</T>
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 pt-4 border-t border-primary-100">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <FaSave className="w-4 h-4 mr-2" />
                  {isEdit ? 'Update FAQ' : 'Create FAQ'}
                </>
              )}
            </button>
            <button type="button" onClick={() => navigate('/admin/faqs')} className="btn-secondary">
              <FaTimes className="w-4 h-4 mr-2" />
              <T>Cancel</T>
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default FAQForm
