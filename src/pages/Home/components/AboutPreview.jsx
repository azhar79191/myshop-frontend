import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { Link } from '../../../routing/localizedRouter'
import { motion } from 'framer-motion'
import { FaArrowRight, FaCheckCircle } from 'react-icons/fa'
import { GiWheat } from 'react-icons/gi'
const highlights = [
  'Authorized dealer of Warble, FFC, Engro, Agro Mark & more',
  'Free crop consultation and on-the-spot pest identification',
  'Every product genuine — original invoice and batch tracking',
  'Trusted by 500+ farmers across the Bahawalnagar belt',
]
const AboutPreview = memo(() => {
  return (
    <section className="section-padding bg-wheat overflow-hidden">
      <div className="container-premium">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left - Image with overlays */}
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
            <div className="relative rounded-3xl overflow-hidden shadow-premium">
              <Localized
                as="img"
                src="https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=800&q=80"
                alt="About Bismillah Spray Center"
                className="w-full h-[420px] lg:h-[500px] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/60 via-transparent to-transparent" />
            </div>

            {/* Experience badge */}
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
              }}
              className="absolute top-3 end-3 sm:-top-6 sm:-end-6 w-28 h-28 bg-gradient-gold rounded-3xl flex flex-col items-center justify-center shadow-gold-lg"
            >
              <p className="text-forest text-2xl sm:text-3xl font-bold leading-none font-sans">
                <T>8+</T>
              </p>
              <p className="text-forest/80 text-[11px] sm:text-xs font-semibold text-center leading-tight mt-1 font-sans">
                <T>Years of</T>
                <br />
                <T>Trust</T>
              </p>
            </motion.div>

            {/* Bottom stat card */}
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
                delay: 0.5,
              }}
              className="absolute bottom-3 start-3 sm:-bottom-6 sm:-start-6 bg-white rounded-2xl p-5 shadow-card-hover border border-primary-700"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-800 rounded-xl flex items-center justify-center">
                  <GiWheat className="w-6 h-6 text-sprout" />
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-forest font-sans">
                    <T>500+</T>
                  </p>
                  <p className="text-primary-300 text-xs sm:text-sm font-sans">
                    <T>Happy Farmers</T>
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right - Content */}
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
              delay: 0.2,
            }}
          >
            <p className="farm-eyebrow">
              <T>About Us</T>
            </p>

            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-forest mb-5 sm:mb-6 leading-tight">
              <T>Trusted by Farmers</T>
              <br />
              <T>Across </T>
              <span className="text-gold">
                <T>Punjab</T>
              </span>
            </h2>

            <p className="text-sm sm:text-base leading-relaxed mb-5 sm:mb-6 text-primary-500 font-sans">
              <T>
                {
                  "\n              Since 2018, Bismillah Spray Center has grown from a single counter in Minchinabad into the region's go-to source for honest agricultural advice and genuine inputs. We don't just sell products — we help you pick the right spray, the right seed and the right dose for your field and your season.\n            "
                }
              </T>
            </p>

            <ul className="space-y-3 mb-8">
              <T>
                {highlights.map((item, i) => (
                  <motion.li
                    key={i}
                    initial={{
                      opacity: 0,
                      x: 20,
                    }}
                    whileInView={{
                      opacity: 1,
                      x: 0,
                    }}
                    viewport={{
                      once: true,
                    }}
                    transition={{
                      delay: 0.3 + i * 0.1,
                    }}
                    className="flex items-center gap-3"
                  >
                    <FaCheckCircle className="w-5 h-5 text-gold flex-shrink-0" />
                    <span className="text-primary-500 text-sm font-sans">
                      <T>{item}</T>
                    </span>
                  </motion.li>
                ))}
              </T>
            </ul>

            <div className="flex flex-wrap gap-4">
              <Link to="/about" className="btn-primary">
                <T>Learn More</T>
                <FaArrowRight className="ml-2 w-4 h-4" />
              </Link>
              <Link to="/services" className="btn-dark">
                <T>Our Services</T>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
})
AboutPreview.displayName = 'AboutPreview'
export default AboutPreview
