import { T, LocalizedInput, LocalizedTextarea } from '../../../i18n/Language'
import { memo, useState, useEffect, useRef } from 'react'
import { useSearchParams } from '../../../routing/localizedRouter'
import { FormFeedback } from '../../../components/ui/FormFeedback'
import { motion } from 'framer-motion'
import { FaArrowRight, FaCheckCircle, FaSeedling, FaLeaf } from 'react-icons/fa'
import { toast } from '../../../i18n/localizedToast'
import { FARMING_QUOTES } from '../../../utils/constants'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { submitServiceRequest } from '../../../services/serviceRequestService'
import Spinner from '../../../components/loaders/Spinner'
import QuoteBanner from '../../../components/common/QuoteBanner'
const ServicesCTA = memo(() => {
  const { services } = useSiteSettings()
  const [searchParams] = useSearchParams()
  const requestedService = searchParams.get('service')
  const submitting = useRef(false)
  const [submitError, setSubmitError] = useState('')
  const serviceHighlights = services.slice(0, 3)
  const [formData, setFormData] = useState({
    serviceType: '',
    name: '',
    phone: '',
    email: '',
    message: '',
    village: '',
    crop: '',
    acreage: '',
    preferredDate: '',
  })
  useEffect(() => {
    if (services.some((service) => service.title === requestedService))
      setFormData((previous) => ({ ...previous, serviceType: requestedService }))
  }, [requestedService, services])
  const [photos, setPhotos] = useState([])
  const [reference, setReference] = useState('')
  const [photoLoading, setPhotoLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.serviceType || !formData.name || !formData.phone || !formData.message) {
      toast.error('Please fill in all required fields')
      return
    }
    if (submitting.current) return
    submitting.current = true
    setSubmitError('')
    setIsSubmitting(true)
    try {
      const response = await submitServiceRequest({
        ...formData,
        fieldPhotos: photos,
      })
      setReference(response.data.reference)
      toast.success('Service request submitted successfully!')
      setIsSubmitted(true)
      setFormData({
        serviceType: '',
        name: '',
        phone: '',
        email: '',
        message: '',
        village: '',
        crop: '',
        acreage: '',
        preferredDate: '',
      })
      setPhotos([])
    } catch (error) {
      setSubmitError(error.message || 'Failed to submit request. Please try again.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }
  const inputClass =
    'w-full px-5 py-4 bg-cream border-2 border-primary-700 rounded-2xl text-forest placeholder:text-primary-400 focus:border-gold focus:ring-4 focus:ring-gold/10 outline-none transition-all font-sans text-sm'
  return (
    <section id="book-service" className="section-padding bg-forest relative overflow-hidden">
      <div className="container-premium relative z-10">
        <motion.div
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
          className="mb-12 lg:mb-16"
        >
          <QuoteBanner quote={FARMING_QUOTES[2].text} author={FARMING_QUOTES[2].author} light />
        </motion.div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 lg:gap-14 xl:gap-20 items-stretch">
          {/* Left */}
          <motion.div
            initial={{
              opacity: 0,
              x: -30,
            }}
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.6,
            }}
            className="flex flex-col lg:pt-4"
          >
            <p className="farm-eyebrow">
              <FaSeedling className="w-4 h-4" />
              <T>Our Services</T>
            </p>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1] mb-6">
              <T>Professional spraying solutions</T>
              <span className="block text-gold">
                <T>for healthier, stronger crops.</T>
              </span>
            </h2>

            <p className="text-primary-500 text-base md:text-lg leading-relaxed max-w-xl mb-10 font-sans">
              <T>
                From season-long crop planning to on-the-spot pest identification and calibrated
                field spraying, we provide reliable agricultural services designed to protect your
                crops and support healthier growth.
              </T>
            </p>

            <div className="space-y-2">
              <T>
                {serviceHighlights.map((service, index) => (
                  <motion.div
                    key={service.title}
                    initial={{
                      opacity: 0,
                      y: 16,
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{
                      once: true,
                    }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.1,
                    }}
                    className="group/item flex items-start gap-4 md:gap-5 py-4 border-t border-white/10 hover:border-gold/30 transition-colors duration-300"
                  >
                    <span className="text-2xl md:text-3xl font-bold text-gold/40 group-hover/item:text-gold transition-colors duration-300 tabular-nums leading-none pt-0.5">
                      <T>0</T>
                      <T>{index + 1}</T>
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-white font-bold text-lg md:text-xl mb-1 group-hover/item:translate-x-1 transition-transform duration-300 font-sans">
                        <T>{service.title}</T>
                      </h3>
                      <p className="text-primary-500 text-sm md:text-base leading-relaxed font-sans">
                        <T>{service.description}</T>
                      </p>
                    </div>
                  </motion.div>
                ))}
              </T>
              <div className="border-t border-white/10" />
            </div>
          </motion.div>

          {/* Right - Form Card */}
          <motion.div
            initial={{
              opacity: 0,
              x: 30,
            }}
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.6,
              delay: 0.2,
            }}
          >
            <div className="bg-white rounded-2xl p-6 sm:p-8 md:p-10 shadow-2xl border border-primary-700">
              <T>
                {isSubmitted ? (
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.95,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    className="text-center py-12"
                  >
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <FaCheckCircle className="w-12 h-12 text-green-500" />
                    </div>
                    <h3 className="text-forest font-bold text-2xl sm:text-3xl mb-3">
                      <T>Success! 🎉</T>
                    </h3>
                    <p className="text-primary-500 text-sm sm:text-base lg:text-lg mb-8 font-sans">
                      <T>Your request has been submitted. Keep reference </T>
                      <T>{reference}</T>
                      <T>. Our team will confirm the date and service details.</T>
                    </p>
                    <button
                      onClick={() => setIsSubmitted(false)}
                      className="px-8 py-4 bg-gradient-gold text-forest font-bold rounded-xl shadow-gold font-sans"
                    >
                      <T>Send Another Request</T>
                    </button>
                  </motion.div>
                ) : (
                  <>
                    <div className="mb-8">
                      <h3 className="text-forest font-bold text-2xl sm:text-3xl mb-2">
                        <T>Book Your Service</T>
                      </h3>
                      <p className="text-primary-500 font-sans text-sm">
                        <T>{"Fill out the form below and we'll get back to you shortly"}</T>
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
                      <fieldset disabled={isSubmitting} className="space-y-5">
                        <div>
                          <label
                            htmlFor="service-type"
                            className="block text-forest font-semibold text-sm mb-2 font-sans"
                          >
                            <T>Service Type </T>
                            <span className="text-red-500">
                              <T>*</T>
                            </span>
                          </label>
                          <select
                            id="service-type"
                            name="serviceType"
                            value={formData.serviceType}
                            onChange={handleChange}
                            className={inputClass}
                            required
                          >
                            <option value="">
                              <T>Select a service...</T>
                            </option>
                            <T>
                              {services.map((s) => (
                                <option key={s.title} value={s.title}>
                                  <T>{s.title}</T>
                                </option>
                              ))}
                            </T>
                          </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label
                              htmlFor="service-name"
                              className="block text-forest font-semibold text-sm mb-2 font-sans"
                            >
                              <T>Your Name </T>
                              <span className="text-red-500">
                                <T>*</T>
                              </span>
                            </label>
                            <LocalizedInput
                              id="service-name"
                              autoComplete="name"
                              name="name"
                              type="text"
                              value={formData.name}
                              onChange={handleChange}
                              placeholder="Your full name"
                              className={inputClass}
                              required
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="service-phone"
                              className="block text-forest font-semibold text-sm mb-2 font-sans"
                            >
                              <T>Phone Number </T>
                              <span className="text-red-500">
                                <T>*</T>
                              </span>
                            </label>
                            <LocalizedInput
                              id="service-phone"
                              autoComplete="tel"
                              name="phone"
                              type="tel"
                              value={formData.phone}
                              onChange={handleChange}
                              placeholder="+92-300-1234567"
                              className={inputClass}
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="service-email"
                            className="block text-forest font-semibold text-sm mb-2 font-sans"
                          >
                            <T>Email (Optional)</T>
                          </label>
                          <LocalizedInput
                            id="service-email"
                            autoComplete="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="your@email.com"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="service-message"
                            className="block text-forest font-semibold text-sm mb-2 font-sans"
                          >
                            <T>Message </T>
                            <span className="text-red-500">
                              <T>*</T>
                            </span>
                          </label>
                          <LocalizedTextarea
                            id="service-message"
                            name="message"
                            rows={4}
                            value={formData.message}
                            onChange={handleChange}
                            placeholder="Tell us about your agricultural needs..."
                            className={`${inputClass} resize-none`}
                            required
                          />
                        </div>

                        <div className="workflow-form">
                          <div className="workflow-grid">
                            <T>
                              {[
                                ['village', 'Village / field location', 'text'],
                                ['crop', 'Crop', 'text'],
                                ['acreage', 'Area in acres', 'number'],
                                ['preferredDate', 'Preferred service date', 'date'],
                              ].map(([key, label, type]) => (
                                <label key={key}>
                                  <T>{label}</T>
                                  <LocalizedInput placeholder={{ crops: 'e.g., Wheat, rice, cotton', activeIngredient: 'e.g., Manufacturer-listed ingredient and concentration', formulation: 'e.g., 50% WP', targetProblems: 'e.g., Aphids, weeds', labelUrl: 'https://manufacturer.com/product-label.pdf', urName: 'مصنوعات کا نام درج کریں', urDescription: 'مصنوعات کی تفصیل درج کریں', urUsage: 'استعمال کی ہدایات درج کریں' }[key]}
                                    name={key}
                                    type={type}
                                    min={
                                      type === 'date'
                                        ? new Date().toLocaleDateString('en-CA')
                                        : type === 'number'
                                          ? 0
                                          : undefined
                                    }
                                    step={type === 'number' ? '0.01' : undefined}
                                    maxLength="200"
                                    value={formData[key]}
                                    onChange={handleChange}
                                    className={inputClass}
                                  />
                                </label>
                              ))}
                            </T>
                          </div>
                          <label>
                            <T>Field photos (optional, up to 3, 2MB each)</T>
                            <LocalizedInput
                              name="fieldPhotos"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              multiple
                              onChange={async (e) => {
                                const files = [...e.target.files]
                                if (
                                  files.length > 3 ||
                                  files.some((file) => file.size > 2 * 1024 * 1024)
                                ) {
                                  toast.error('Choose up to three images, 2MB each')
                                  e.target.value = ''
                                  return
                                }
                                setPhotoLoading(true)
                                try {
                                  setPhotos(
                                    await Promise.all(
                                      files.map(
                                        (file) =>
                                          new Promise((resolve, reject) => {
                                            const reader = new FileReader()
                                            reader.onload = () => resolve(reader.result)
                                            reader.onerror = reject
                                            reader.readAsDataURL(file)
                                          }),
                                      ),
                                    ),
                                  )
                                } catch {
                                  toast.error('Could not read photos')
                                } finally {
                                  setPhotoLoading(false)
                                }
                              }}
                            />
                          </label>
                          <T>
                            {photos.length > 0 && (
                              <>
                                <p>
                                  <T>{photos.length}</T>
                                  <T> photos selected</T>
                                </p>
                                <button type="button" onClick={() => setPhotos([])}>
                                  <T>Remove photos</T>
                                </button>
                              </>
                            )}
                          </T>
                        </div>
                        <FormFeedback>{submitError}</FormFeedback>
                        <button
                          type="submit"
                          disabled={isSubmitting || photoLoading}
                          className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-gradient-gold text-forest font-bold rounded-2xl transition-all hover:shadow-gold-lg disabled:opacity-70 font-sans"
                        >
                          <T>
                            {isSubmitting ? (
                              <>
                                <Spinner size="sm" />
                                <span>
                                  <T>Submitting...</T>
                                </span>
                              </>
                            ) : (
                              <>
                                <span>
                                  <T>Submit Request</T>
                                </span>
                                <FaArrowRight className="w-5 h-5" />
                              </>
                            )}
                          </T>
                        </button>
                      </fieldset>
                    </form>
                  </>
                )}
              </T>
            </div>

            <div className="pt-4 flex items-center gap-3 text-primary-500 text-sm font-sans">
              <FaLeaf className="w-4 h-4 text-gold flex-shrink-0" />
              <span>
                <T>Trusted agricultural services — genuine products and advice you can act on.</T>
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
})
ServicesCTA.displayName = 'ServicesCTA'
export default ServicesCTA
