import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { GiCheckMark, GiTeacher, GiPriceTag, GiTruck } from 'react-icons/gi'
import { WHY_CHOOSE_US } from '../../../utils/constants'
const iconMap = {
  GiCheckMark,
  GiTeacher,
  GiPriceTag,
  GiTruck,
}
const colors = [
  {
    bg: 'bg-gold/10',
    icon: 'text-gold',
    border: 'hover:border-gold/40',
  },
  {
    bg: 'bg-sprout/10',
    icon: 'text-sprout',
    border: 'hover:border-sprout/40',
  },
]
const WhyChooseUs = memo(() => {
  return (
    <section className="section-padding bg-wheat relative overflow-hidden">
      <div className="container-premium relative z-10">
        {/* Header */}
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
          className="text-center mb-16"
        >
          <p className="farm-eyebrow justify-center">
            <T>Our Advantages</T>
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-forest mb-4">
            <T>Why Choose Us?</T>
          </h2>
          <p className="text-primary-500 text-lg max-w-xl mx-auto font-sans">
            <T>
              {
                "\n            We don't just sell inputs — we stand beside you from sowing to harvest with honest advice and genuine products.\n          "
              }
            </T>
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <T>
            {WHY_CHOOSE_US.map((item, index) => {
              const IconComponent = iconMap[item.icon] || GiCheckMark
              const color = colors[index % colors.length]
              return (
                <motion.article
                  key={item.title}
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
                  className={`group relative rounded-2xl border border-primary-700 bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:shadow-card-hover cursor-default ${color.border}`}
                >
                  {/* Number */}
                  <span className="absolute top-5 right-5 text-5xl font-bold text-primary/5 group-hover:text-primary/10 transition-colors">
                    <T>{String(index + 1).padStart(2, '0')}</T>
                  </span>

                  <div
                    className={`w-14 h-14 ${color.bg} rounded-2xl flex items-center justify-center mb-5 transition-all duration-300`}
                  >
                    <IconComponent className={`w-7 h-7 ${color.icon}`} />
                  </div>

                  <h3 className="text-forest font-bold text-lg mb-3 group-hover:text-gold transition-colors">
                    <T>{item.title}</T>
                  </h3>
                  <p className="text-primary-500 text-sm leading-relaxed font-sans">
                    <T>{item.description}</T>
                  </p>
                </motion.article>
              )
            })}
          </T>
        </div>
      </div>
    </section>
  )
})
WhyChooseUs.displayName = 'WhyChooseUs'
export default WhyChooseUs
