import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import SectionTitle from '../../../components/common/SectionTitle'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
const Timeline = memo(() => {
  const { milestones } = useSiteSettings()
  return (
    <section className="section-padding bg-wheat overflow-x-clip">
      <div className="container-premium">
        <SectionTitle title="Our Journey" subtitle="Timeline" />

        <div className="max-w-3xl mx-auto">
          <T>
            {milestones.map((milestone, index) => (
              <motion.article
                key={milestone.year}
                initial={{
                  opacity: 0,
                  x: index % 2 === 0 ? -30 : 30,
                }}
                whileInView={{
                  opacity: 1,
                  x: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                className="flex gap-3 sm:gap-6 mb-6 sm:mb-8 last:mb-0"
              >
                {/* Timeline node */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-gold rounded-full flex items-center justify-center shadow-gold-lg">
                    <time className="text-forest font-bold text-xs sm:text-sm font-sans">
                      <T>{milestone.year}</T>
                    </time>
                  </div>
                  <T>
                    {index < milestones.length - 1 && (
                      <div className="w-0.5 flex-grow bg-gold/30 mt-2" />
                    )}
                  </T>
                </div>

                {/* Content Card */}
                <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-card flex-grow min-w-0 border border-primary-700 hover:border-gold/20 transition-colors">
                  <h3 className="text-forest font-bold text-base sm:text-lg mb-1.5 sm:mb-2">
                    <T>{milestone.title}</T>
                  </h3>
                  <p className="text-primary-500 text-xs sm:text-sm leading-relaxed font-sans">
                    <T>{milestone.description}</T>
                  </p>
                </div>
              </motion.article>
            ))}
          </T>
        </div>
      </div>
    </section>
  )
})
Timeline.displayName = 'Timeline'
export default Timeline
