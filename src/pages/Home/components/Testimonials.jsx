import { T, Localized } from '../../../i18n/Language'
import { memo, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaStar, FaQuoteLeft, FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { useContentData } from '../../../contexts/DataContext'
const TestimonialCard = ({ testimonial, index }) => (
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
    transition={{
      delay: index * 0.1,
    }}
    className="relative h-full rounded-2xl border border-primary-700 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
  >
    <FaQuoteLeft className="mb-4 h-8 w-8 text-gold/40" />
    <p className="mb-6 text-sm leading-relaxed text-primary-500 line-clamp-4 font-sans">
      <T>{testimonial.content}</T>
    </p>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-sm font-bold text-forest font-sans">
          <T>{testimonial.name?.charAt(0)?.toUpperCase()}</T>
        </div>
        <div>
          <p className="text-sm font-semibold text-forest font-sans">
            <T>{testimonial.name}</T>
          </p>
          <p className="text-xs text-primary-500 font-sans">
            <T>{testimonial.role}</T>
          </p>
        </div>
      </div>
      <div className="flex gap-0.5">
        <T>
          {[...Array(5)].map((_, i) => (
            <FaStar
              key={i}
              className={`h-3.5 w-3.5 ${i < (testimonial.rating || 5) ? 'text-gold' : 'text-primary-700'}`}
            />
          ))}
        </T>
      </div>
    </div>
  </motion.div>
)
const Testimonials = memo(() => {
  const { testimonials: apiTestimonials } = useContentData()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const safeTestimonials = Array.isArray(apiTestimonials) ? apiTestimonials : []
  const testimonials = safeTestimonials.slice(0, 4).map((item) => ({
    name: item.name,
    role: item.location || 'Valued Customer',
    content: item.message,
    rating: item.rating,
  }))
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const check = () => setIsMobile(media.matches)
    check()
    media.addEventListener('change', check)
    return () => media.removeEventListener('change', check)
  }, [])
  useEffect(() => {
    if (currentIndex >= testimonials.length) setCurrentIndex(0)
  }, [currentIndex, testimonials.length])
  useEffect(() => {
    if (isMobile && testimonials.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length)
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [isMobile, testimonials.length])
  return (
    <section className="section-padding bg-wheat relative overflow-hidden">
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
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <p className="farm-eyebrow justify-center">
            <T>Testimonials</T>
          </p>
          <h2 className="text-3xl font-bold text-forest md:text-4xl lg:text-5xl">
            <T>What </T>
            <span className="text-gold">
              <T>Farmers Say</T>
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-primary-500 font-sans">
            <T>
              {
                "\n            Don't just take our word for it — hear from the growers who trust us season after season.\n          "
              }
            </T>
          </p>
        </motion.div>

        <T>
          {testimonials.length === 0 ? (
            <p className="text-center text-primary-500">
              <T>Customer testimonials will appear here once approved.</T>
            </p>
          ) : isMobile ? (
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{
                    opacity: 0,
                    x: 50,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: -50,
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                >
                  <TestimonialCard testimonial={testimonials[currentIndex]} index={0} />
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 flex items-center justify-center gap-4">
                <Localized
                  as="button"
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setCurrentIndex((p) => (p - 1 + testimonials.length) % testimonials.length)
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-primary-700 text-forest transition-all hover:border-gold hover:text-gold"
                >
                  <FaChevronLeft className="h-3.5 w-3.5" />
                </Localized>
                <div className="flex gap-2">
                  <T>
                    {testimonials.map((_, i) => (
                      <Localized
                        as="button"
                        key={i}
                        type="button"
                        aria-label={`Show testimonial ${i + 1}`}
                        aria-pressed={i === currentIndex}
                        onClick={() => setCurrentIndex(i)}
                        className={`h-2 rounded-full transition-all duration-300 ${i === currentIndex ? 'w-6 bg-gold' : 'w-2 bg-primary-700'}`}
                      />
                    ))}
                  </T>
                </div>
                <Localized
                  as="button"
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() => setCurrentIndex((p) => (p + 1) % testimonials.length)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-primary-700 text-forest transition-all hover:border-gold hover:text-gold"
                >
                  <FaChevronRight className="h-3.5 w-3.5" />
                </Localized>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <T>
                {testimonials.map((t, i) => (
                  <TestimonialCard key={t.name + i} testimonial={t} index={i} />
                ))}
              </T>
            </div>
          )}
        </T>
      </div>
    </section>
  )
})
Testimonials.displayName = 'Testimonials'
export default Testimonials
