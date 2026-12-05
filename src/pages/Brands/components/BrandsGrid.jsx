import { responsiveImage } from '../../../utils/responsiveImages'
import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { Link } from '../../../routing/localizedRouter'
import { memo } from 'react'
import { motion } from 'framer-motion'
const BrandsGrid = memo(({ brands }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      <T>
        {brands.map((brand, index) => (
          <motion.div
            key={brand._id}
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
              delay: Math.min(index % 8, 7) * 0.065,
            }}
            whileHover={{
              y: -3,
            }}
            className="bg-white rounded-2xl p-4 md:p-6 shadow-card hover:shadow-gold-lg transition-all duration-300 flex items-center justify-center group border border-primary-700 hover:border-gold/30"
          >
            <Link
              className="brand-catalog-link text-center"
              to={`/products?brand=${encodeURIComponent(brand.name)}`}
            >
              <div className="relative overflow-hidden mb-3">
                <Localized
                  as="img"
                  {...responsiveImage(
                    brand.logo,
                    '(min-width: 768px) 160px, 120px',
                    [120, 240, 320],
                  )}
                  decoding="async"
                  width="160"
                  height="80"
                  alt={brand.name}
                  className="max-w-full h-12 md:h-20 object-contain mx-auto transition-transform duration-300 group-hover:scale-110"
                  loading="lazy"
                />
              </div>
              <h3 className="font-semibold text-forest text-xs md:text-sm group-hover:text-gold transition-colors duration-300 font-sans">
                <T>{brand.name}</T>
              </h3>
              <T>
                {brand.country && (
                  <p className="text-xs text-primary-500 mt-1 font-sans">
                    <T>{brand.country}</T>
                  </p>
                )}
              </T>
              <span className="brand-catalog-action">
                <T>View products</T>
              </span>
            </Link>
          </motion.div>
        ))}
      </T>
    </div>
  )
})
BrandsGrid.displayName = 'BrandsGrid'
export default BrandsGrid
