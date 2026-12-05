import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { FaAward, FaUsers, FaBoxOpen, FaHandshake } from 'react-icons/fa'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
const statIcons = [FaAward, FaUsers, FaBoxOpen, FaHandshake]
const Stats = memo(() => {
  const { aboutStats } = useSiteSettings()
  return (
    <section className="section-padding bg-forest relative overflow-hidden">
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
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <p className="farm-eyebrow justify-center">
            <T>By the Numbers</T>
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3">
            <T>Numbers That Speak </T>
            <span className="text-gold">
              <T>for Themselves</T>
            </span>
          </h2>
          <p className="text-primary-500 text-sm sm:text-base font-sans">
            <T>Years of trust, built one honest harvest at a time.</T>
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <T>
            {aboutStats.map((stat, index) => {
              const Icon = statIcons[index % statIcons.length]
              return (
                <motion.div
                  key={stat.label}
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
                  className="group relative bg-white/5 border border-white/10 hover:border-gold/30 rounded-2xl p-6 sm:p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-gold"
                >
                  <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-gold/20 transition-colors duration-300">
                    <Icon className="w-6 h-6 text-gold" />
                  </div>
                  <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-gold mb-2">
                    <T>{stat.number}</T>
                  </p>
                  <p className="text-primary-500 font-medium text-xs sm:text-sm font-sans">
                    <T>{stat.label}</T>
                  </p>
                </motion.div>
              )
            })}
          </T>
        </div>
      </div>
    </section>
  )
})
Stats.displayName = 'Stats'
export default Stats
