import { responsiveImage } from '../../../utils/responsiveImages'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { usePageImage } from '../../../hooks/usePageContent'
import { contentText, siteStat } from '../../../utils/siteContent'
import { Localized } from '../../../i18n/Language'
import { T, useLanguage } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { FaBullseye, FaEye, FaLeaf } from 'react-icons/fa'
const MissionVision = memo(() => {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const image = usePageImage('mission')
  const pillars = [
    [FaBullseye, 'Mission', 'mission'],
    [FaEye, 'Vision', 'vision'],
    [FaLeaf, 'Values', 'values'],
  ].map(([icon, label, key]) => ({
    icon,
    label,
    color: 'bg-gold/10 text-gold',
    text: contentText(settings.aboutContent[key], locale, settings),
  }))
  return (
    <section className="section-padding bg-cream overflow-hidden">
      <div className="container-premium">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left — Image with floating badges */}
          <motion.div
            initial={{
              opacity: 0,
              x: -40,
            }}
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.7,
            }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-premium">
              <Localized
                as="img"
                {...responsiveImage(image.src, '(min-width: 1024px) 50vw, 100vw')}
                decoding="async"
                alt={image.alt}
                className="w-full h-[340px] sm:h-[420px] lg:h-[480px] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/50 via-transparent to-transparent" />
            </div>

            {/* Since badge */}
            <motion.div
              initial={{
                scale: 0,
              }}
              whileInView={{
                scale: 1,
              }}
              viewport={{
                once: true,
              }}
              transition={{
                delay: 0.4,
                type: 'spring',
                stiffness: 200,
              }}
              style={{ display: siteStat(settings, 0) === '' ? 'none' : undefined }}
              className="absolute top-3 end-3 sm:-top-5 sm:-end-5 w-24 h-24 bg-gradient-gold rounded-2xl flex flex-col items-center justify-center shadow-gold-lg"
            >
              <p className="text-forest font-bold text-2xl leading-none font-sans">
                <T>{siteStat(settings, 0)}</T>
              </p>
              <p className="text-forest/75 text-[10px] font-semibold text-center leading-tight mt-1 font-sans">
                <T>Years</T>
                <br />
                <T>of Trust</T>
              </p>
            </motion.div>

            {/* Farmers badge */}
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
                delay: 0.55,
              }}
              style={{ display: siteStat(settings, 1) === '' ? 'none' : undefined }}
              className="absolute bottom-3 start-3 sm:-bottom-5 sm:-start-5 bg-white rounded-2xl px-5 py-4 shadow-card-hover border border-primary-700 flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-primary-800 rounded-xl flex items-center justify-center flex-shrink-0">
                <FaLeaf className="w-5 h-5 text-sprout" />
              </div>
              <div>
                <p className="text-forest font-bold text-xl leading-none font-sans">
                  <T>{siteStat(settings, 1)}</T>
                </p>
                <p className="text-primary-500 text-xs mt-0.5 font-sans">
                  <T>Happy Farmers</T>
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Right — Mission / Vision / Values cards */}
          <motion.div
            initial={{
              opacity: 0,
              x: 40,
            }}
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.7,
              delay: 0.15,
            }}
          >
            <p className="farm-eyebrow">
              <T>Who We Are</T>
            </p>

            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-forest leading-tight mb-8">
              <T>Purpose That Guides</T>
              <span className="block text-gold">
                <T>Every Season</T>
              </span>
            </h2>

            <div className="space-y-4">
              <T>
                {pillars.map((pillar, i) => {
                  const Icon = pillar.icon
                  return (
                    <motion.div
                      key={pillar.label}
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
                        delay: 0.2 + i * 0.12,
                      }}
                      className="flex gap-4 p-5 bg-white rounded-2xl border border-primary-700 shadow-card hover:border-gold/30 hover:shadow-card-hover transition-all duration-300"
                    >
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${pillar.color}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-forest font-bold text-base mb-1 font-sans">
                          <T>{pillar.label}</T>
                        </h3>
                        <p className="text-primary-500 text-sm leading-relaxed font-sans">
                          <T>{pillar.text}</T>
                        </p>
                      </div>
                    </motion.div>
                  )
                })}
              </T>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
})
MissionVision.displayName = 'MissionVision'
export default MissionVision
