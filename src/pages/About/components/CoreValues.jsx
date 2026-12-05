import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { contentText } from '../../../utils/siteContent'
import { T, useLanguage } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { FaShieldAlt, FaUsers, FaLeaf, FaAward } from 'react-icons/fa'
import SectionTitle from '../../../components/common/SectionTitle'
const CoreValues = memo(() => {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const icons = [FaShieldAlt, FaUsers, FaLeaf, FaAward]
  const values = settings.aboutContent.coreValues.map((value, index) => ({
    icon: icons[index % icons.length],
    title: contentText(value.title, locale, settings),
    description: contentText(value.description, locale, settings),
  }))
  return (
    <section className="section-padding bg-forest text-white relative overflow-hidden">
      <div className="container-premium relative z-10">
        <SectionTitle title="Our Core Values" subtitle="What Drives Us" light />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <T>
            {values.map((value, index) => (
              <motion.article
                key={value.title}
                initial={{
                  opacity: 0,
                  y: 30,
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
                  delay: index * 0.1,
                }}
                className="bg-white/5 rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-white/10 hover:border-gold/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gold/10 rounded-lg sm:rounded-xl flex items-center justify-center mb-4 sm:mb-6">
                  <value.icon className="w-6 h-6 sm:w-7 sm:h-7 text-gold" />
                </div>
                <h3 className="text-white font-bold text-lg sm:text-xl mb-2 sm:mb-3">
                  <T>{value.title}</T>
                </h3>
                <p className="text-primary-500 text-xs sm:text-sm leading-relaxed font-sans">
                  <T>{value.description}</T>
                </p>
              </motion.article>
            ))}
          </T>
        </div>
      </div>
    </section>
  )
})
CoreValues.displayName = 'CoreValues'
export default CoreValues
