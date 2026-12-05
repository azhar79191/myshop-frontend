import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { motion } from 'framer-motion'
import { FaGlobe } from 'react-icons/fa'
const WhyBrandsMatter = memo(() => {
  const benefits = [
    {
      title: 'Quality You Can Verify',
      desc: "Every batch is quality-controlled at source and carries the manufacturer's original warranty — no guesswork.",
    },
    {
      title: 'The Latest Formulations',
      desc: 'New-generation chemistry and improved seed genetics reach your field as soon as the brands release them.',
    },
    {
      title: '100% Genuine, Always',
      desc: 'Buying direct from authorized distributors means zero counterfeits and zero diluted products.',
    },
    {
      title: 'Expert-Backed Support',
      desc: 'Manufacturer training and technical guidance sit behind every recommendation we make to you.',
    },
    {
      title: 'Honest, Fair Pricing',
      desc: 'Authorized-dealer status lets us pass on the best rates, with real discounts on bulk orders.',
    },
    {
      title: 'Everything Under One Roof',
      desc: 'Full product ranges from every brand we carry — so you finish your list in a single visit.',
    },
  ]
  return (
    <section className="section-padding bg-forest text-white relative overflow-hidden">
      <div className="container-premium relative z-10">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-12">
          <T>Why Partner Brands Matter</T>
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <T>
            {benefits.map((item, index) => (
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
                className="bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-gold/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center mb-4">
                  <FaGlobe className="w-6 h-6 text-gold" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2 font-sans">
                  <T>{item.title}</T>
                </h3>
                <p className="text-primary-500 text-sm font-sans">
                  <T>{item.desc}</T>
                </p>
              </motion.article>
            ))}
          </T>
        </div>
      </div>
    </section>
  )
})
WhyBrandsMatter.displayName = 'WhyBrandsMatter'
export default WhyBrandsMatter
