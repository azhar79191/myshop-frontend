import { T, Localized, LocalizedInput, LocalizedTextarea } from '../../i18n/Language'
import { useState, useEffect, memo, useCallback } from 'react'
import { FaStar, FaPaperPlane } from 'react-icons/fa'
import { toast } from '../../i18n/localizedToast'
import { submitTestimonial } from '../../services/testimonialService'

/**
 * Testimonial Form Component
 * Allows users to submit feedback and testimonials
 */
const TestimonialForm = memo(({ productId, productName }) => {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    rating: 5,
    message: '',
    productUsed: '',
    productId: productId || '',
  })
  useEffect(() => {
    if (productName) {
      setFormData((prev) => ({
        ...prev,
        productUsed: productName,
      }))
    }
    if (productId) {
      setFormData((prev) => ({
        ...prev,
        productId,
      }))
    }
  }, [productId, productName])
  const [hoveredRating, setHoveredRating] = useState(0)
  const [loading, setLoading] = useState(false)
  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }, [])
  const handleRatingClick = useCallback((rating) => {
    setFormData((prev) => ({
      ...prev,
      rating,
    }))
  }, [])
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (!formData.name.trim()) {
      toast.error('Please enter your name')
      return
    }
    if (!formData.message.trim()) {
      toast.error('Please enter your feedback')
      return
    }
    if (formData.message.trim().length < 10) {
      toast.error('Feedback must be at least 10 characters long')
      return
    }
    try {
      setLoading(true)
      await submitTestimonial(formData)
      toast.success('Thank you for your feedback! It will be reviewed and published soon.')

      // Reset form
      setFormData({
        name: '',
        location: '',
        rating: 5,
        message: '',
        productUsed: productName || '',
        productId: productId || '',
      })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit feedback. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="bg-white rounded-xl shadow-card p-6 md:p-8">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-primary mb-2">
          <T>Share Your Experience</T>
        </h3>
        <p className="text-primary-500">
          <T>
            {
              "\n          We'd love to hear about your experience with our products and services\n        "
            }
          </T>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label htmlFor="review-name" className="block text-sm font-medium text-primary mb-2">
            <T>Your Name </T>
            <span className="text-red-500">
              <T>*</T>
            </span>
          </label>
          <LocalizedInput
            type="text"
            id="review-name"
            autoComplete="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border border-primary-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            placeholder="Enter your name"
          />
        </div>

        {/* Location */}
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-primary mb-2">
            <T>Location (Optional)</T>
          </label>
          <LocalizedInput
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-primary-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            placeholder="e.g., Karachi, Pakistan"
          />
        </div>

        {/* Rating */}
        <fieldset>
          <legend className="block text-sm font-medium text-primary mb-2">
            <T>Rating </T>
            <span className="text-red-500">
              <T>*</T>
            </span>
          </legend>
          <div className="flex gap-2">
            <T>
              {[1, 2, 3, 4, 5].map((star) => (
                <Localized
                  as="button"
                  key={star}
                  type="button"
                  aria-label={`${star} out of 5 stars`}
                  aria-pressed={formData.rating === star}
                  onClick={() => handleRatingClick(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <FaStar
                    className={`w-8 h-8 ${star <= (hoveredRating || formData.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                  />
                </Localized>
              ))}
            </T>
            <span className="ms-2 text-primary-500 self-center">
              <T>(</T>
              <T>{formData.rating}</T> <T>{formData.rating === 1 ? 'star' : 'stars'}</T>
              <T>)</T>
            </span>
          </div>
        </fieldset>

        {/* Product Used */}
        <div>
          <label htmlFor="productUsed" className="block text-sm font-medium text-primary mb-2">
            <T>Product Used </T>
            <T>{!productName && '(Optional)'}</T>
          </label>
          <LocalizedInput
            type="text"
            id="productUsed"
            name="productUsed"
            value={formData.productUsed}
            onChange={handleChange}
            disabled={!!productName}
            className={`w-full px-4 py-3 border border-primary-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all ${productName ? 'bg-primary-700 cursor-not-allowed' : ''}`}
            placeholder={productName ? '' : 'e.g., Pesticide, Fertilizer, Consultation'}
          />
        </div>

        {/* Message */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-primary mb-2">
            <T>Your Feedback </T>
            <span className="text-red-500">
              <T>*</T>
            </span>
          </label>
          <LocalizedTextarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows="5"
            className="w-full px-4 py-3 border border-primary-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
            placeholder="Share your experience with us..."
          />
          <p className="text-xs text-primary-500 mt-1">
            <T>Minimum 10 characters (</T>
            <T>{formData.message.length}</T>
            <T>/10)</T>
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <T>
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <T>Submitting...</T>
              </>
            ) : (
              <>
                <FaPaperPlane />
                <T>Submit Feedback</T>
              </>
            )}
          </T>
        </button>

        <p className="text-xs text-primary-500 text-center">
          <T>Your feedback will be reviewed before being published on our website</T>
        </p>
      </form>
    </div>
  )
})
TestimonialForm.displayName = 'TestimonialForm'
export default TestimonialForm
