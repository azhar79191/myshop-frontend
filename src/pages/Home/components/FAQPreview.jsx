import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { Link } from '../../../routing/localizedRouter'
import { motion } from 'framer-motion'
import { FaArrowRight } from 'react-icons/fa'
import FAQItem from '../../../components/ui/FAQItem'
import { useContentData } from '../../../contexts/DataContext'
const FAQPreview = memo(() => {
  const { faqs } = useContentData()
  const previewFaqs = faqs.slice(0, 5)
  return (
    <section className="section-padding bg-forest relative overflow-hidden">
      <div className="container-premium relative z-10">
        <div className="grid lg:grid-cols-[1fr_1.6fr] gap-12 lg:gap-20 items-start">
          {/* Left — sticky label column */}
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
            className="lg:sticky lg:top-28"
          >
            <p className="farm-eyebrow">
              <T>Need Help?</T>
            </p>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-5">
              <T>Frequently Asked</T>
              <span className="block text-gold">
                <T>Questions</T>
              </span>
            </h2>

            <p className="text-primary-500 text-base leading-relaxed mb-8 font-sans">
              <T>
                Quick answers to the questions farmers ask most — from product dosing to delivery
                timelines and everything in between.
              </T>
            </p>

            <Link
              to="/faq"
              className="group inline-flex items-center gap-2 px-6 py-3.5 bg-gold text-forest font-bold rounded-xl hover:bg-gold-400 transition-all duration-300 shadow-gold hover:-translate-y-0.5 font-sans"
            >
              <T>Browse All FAQs</T>
              <FaArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>

          {/* Right — accordion list */}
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
              delay: 0.15,
            }}
            className="space-y-3"
          >
            <T>
              {previewFaqs.map((faq, index) => (
                <FAQItem key={faq._id || index} faq={faq} index={index} dark />
              ))}
            </T>
          </motion.div>
        </div>
      </div>
    </section>
  )
})
FAQPreview.displayName = 'FAQPreview'
export default FAQPreview
