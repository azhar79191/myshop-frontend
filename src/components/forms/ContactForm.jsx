import { T, LocalizedInput, LocalizedTextarea } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { FaUser, FaEnvelope, FaPhone, FaComment, FaPaperPlane, FaCheckCircle } from 'react-icons/fa'
import { toast } from '../../i18n/localizedToast'
import { contactService } from '../../services/contactService'
import { validateContactForm } from '../../utils/validations'
import { FieldError, FormFeedback } from '../ui/FormFeedback'
import Spinner from '../loaders/Spinner'
const inputBase =
  'w-full py-3 md:py-4 bg-cream border border-primary-700 rounded-xl text-forest placeholder:text-primary-400 focus:border-gold focus:ring-4 focus:ring-gold/10 outline-none transition-all font-sans text-sm'
const ContactForm = () => {
  const { responseMessage } = useSiteSettings()
  const formRef = useRef(null)
  const submitting = useRef(false)
  const [submitError, setSubmitError] = useState('')
  const [reference, setReference] = useState('')
  const [formData, setFormData] = useState({
    preferredContact: 'phone',
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name])
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }))
  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting.current) return
    setSubmitError('')
    const validation = validateContactForm(formData)
    if (!validation.isValid) {
      setErrors(validation.errors)
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    submitting.current = true
    setIsSubmitting(true)
    try {
      const response = await contactService.submit(formData)
      if (response.success) {
        setReference(response.data.reference)
        setIsSubmitted(true)
        toast.success(response.message || 'Message sent successfully!')
        setFormData({
          preferredContact: 'phone',
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
        })
      }
    } catch (error) {
      setSubmitError(error.message || 'Failed to send message. Please try again.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }
  if (isSubmitted) {
    return (
      <div className="relative overflow-hidden border border-primary-700 bg-white p-6 shadow-2xl md:p-8 lg:p-10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/8 rounded-full -translate-y-1/2 translate-x-1/2" />
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          className="text-center py-12 relative z-10"
        >
          <div className="w-20 h-20 md:w-24 md:h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaCheckCircle className="w-10 h-10 md:w-12 md:h-12 text-green-500" />
          </div>
          <h3 className="text-forest font-bold text-2xl md:text-3xl mb-3">
            <T>Message sent.</T>
          </h3>
          <p className="text-primary-500 text-base md:text-lg mb-8 font-sans">
            <T>{responseMessage}</T>
            <T> Reference: </T>
            <T>{reference}</T>
          </p>
          <button
            onClick={() => setIsSubmitted(false)}
            className="px-6 py-3 md:px-8 md:py-4 bg-gradient-gold text-forest font-bold rounded-xl shadow-gold font-sans"
          >
            <T>Send Another Message</T>
          </button>
        </motion.div>
      </div>
    )
  }
  return (
    <div className="relative overflow-hidden border border-primary-700 bg-white p-6 shadow-2xl md:p-8 lg:p-10">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gold/8 rounded-full -translate-y-1/2 translate-x-1/2" />

      <motion.form
        ref={formRef}
        aria-busy={isSubmitting}
        initial={{
          opacity: 0,
          y: 20,
        }}
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        viewport={{
          once: true,
        }}
        transition={{
          duration: 0.5,
        }}
        onSubmit={handleSubmit}
        className="relative z-10"
        noValidate
      >
        <div className="mb-6 md:mb-8">
          <h3 className="text-forest font-bold text-2xl md:text-3xl mb-2">
            <T>Send Us a Message</T>
          </h3>
          <p className="text-primary-500 text-sm md:text-base font-sans">
            <T>{"Fill out the form below and we'll get back to you soon"}</T>
          </p>
        </div>

        <fieldset disabled={isSubmitting} className="space-y-4 md:space-y-5">
          <label className="workflow-form">
            <T>Preferred reply method</T>
            <select
              className={inputBase}
              name="preferredContact"
              value={formData.preferredContact}
              onChange={handleChange}
            >
              <option value="phone">
                <T>Phone</T>
              </option>
              <option value="whatsapp">
                <T>WhatsApp</T>
              </option>
              <option value="email">
                <T>Email</T>
              </option>
            </select>
          </label>
          <div className="grid grid-cols-1 gap-4 md:gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-forest font-semibold text-sm mb-2 font-sans"
              >
                <T>Full Name </T>
                <span className="text-red-500">
                  <T>*</T>
                </span>
              </label>
              <div className="relative">
                <FaUser className="absolute start-4 md:start-5 top-1/2 -translate-y-1/2 text-primary-400 w-4 h-4" />
                <LocalizedInput
                  id="contact-name"
                  autoComplete="name"
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  className={`${inputBase} ps-12 md:ps-14 pe-4 md:pe-5 ${errors.name ? 'border-red-400' : ''}`}
                />
              </div>
              <FieldError id="contact-name-error">{errors.name}</FieldError>
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="block text-forest font-semibold text-sm mb-2 font-sans"
              >
                <T>
                  {formData.preferredContact === 'email' ? 'Email Address' : 'Email (Optional)'}
                </T>
              </label>
              <div className="relative">
                <FaEnvelope className="absolute start-4 md:start-5 top-1/2 -translate-y-1/2 text-primary-400 w-4 h-4" />
                <LocalizedInput
                  id="contact-email"
                  required={formData.preferredContact === 'email'}
                  autoComplete="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  className={`${inputBase} ps-12 md:ps-14 pe-4 md:pe-5 ${errors.email ? 'border-red-400' : ''}`}
                />
              </div>
              <FieldError id="contact-email-error">{errors.email}</FieldError>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-phone"
                className="block text-forest font-semibold text-sm mb-2 font-sans"
              >
                <T>
                  {formData.preferredContact === 'email'
                    ? 'Phone Number (Optional)'
                    : 'Phone Number'}
                </T>
              </label>
              <div className="relative">
                <FaPhone className="absolute start-4 md:start-5 top-1/2 -translate-y-1/2 text-primary-400 w-4 h-4" />
                <LocalizedInput
                  id="contact-phone"
                  required={formData.preferredContact !== 'email'}
                  autoComplete="tel"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+92-300-1234567"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                  className={`${inputBase} ps-12 md:ps-14 pe-4 md:pe-5 ${errors.phone ? 'border-red-400' : ''}`}
                />
              </div>
              <FieldError id="contact-phone-error">{errors.phone}</FieldError>
            </div>
            <div>
              <label
                htmlFor="contact-subject"
                className="block text-forest font-semibold text-sm mb-2 font-sans"
              >
                <T>Subject </T>
                <span className="text-red-500">
                  <T>*</T>
                </span>
              </label>
              <div className="relative">
                <FaComment className="absolute start-4 md:start-5 top-1/2 -translate-y-1/2 text-primary-400 w-4 h-4" />
                <LocalizedInput
                  id="contact-subject"
                  required
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="How can we help?"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className={`${inputBase} ps-12 md:ps-14 pe-4 md:pe-5 ${errors.subject ? 'border-red-400' : ''}`}
                />
              </div>
              <FieldError id="contact-subject-error">{errors.subject}</FieldError>
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-forest font-semibold text-sm mb-2 font-sans"
            >
              <T>Message </T>
              <span className="text-red-500">
                <T>*</T>
              </span>
            </label>
            <LocalizedTextarea
              id="contact-message"
              required
              name="message"
              value={formData.message}
              onChange={handleChange}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'contact-message-error' : undefined}
              placeholder="Tell us about your requirements..."
              rows={4}
              className={`${inputBase} px-4 md:px-5 resize-none ${errors.message ? 'border-red-400' : ''}`}
            />
            <FieldError id="contact-message-error">{errors.message}</FieldError>
          </div>

          <FormFeedback>{submitError}</FormFeedback>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 md:gap-3 px-6 py-4 md:px-8 md:py-5 bg-gradient-gold text-forest font-bold rounded-xl transition-all hover:shadow-gold-lg disabled:opacity-70 font-sans"
          >
            <T>
              {isSubmitting ? (
                <>
                  <Spinner size="sm" color="primary" />
                  <span>
                    <T>Sending...</T>
                  </span>
                </>
              ) : (
                <>
                  <span>
                    <T>Send Message</T>
                  </span>
                  <FaPaperPlane className="w-4 h-4 md:w-5 md:h-5" />
                </>
              )}
            </T>
          </button>
        </fieldset>
      </motion.form>
    </div>
  )
}
export default ContactForm
