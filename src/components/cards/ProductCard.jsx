import { productTextLanguage } from '../../utils/productPresentation'
import { useLanguage, T } from '../../i18n/Language'
import { memo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from '../../routing/localizedRouter'
import { ArrowUpRight } from 'lucide-react'
import { productAvailability } from '../../utils/productPresentation'
import { formatPrice, getStockStatusColor } from '../../utils/helpers'
import LazyImage from '../common/LazyImage'
const MotionLink = motion(Link)
const ProductCard = memo(({ product, index = 0 }) => {
  const { locale } = useLanguage()
  const displayProduct =
    locale === 'ur'
      ? {
          ...product,
          ...Object.fromEntries(
            Object.entries(product.translations?.ur || {}).filter(([, value]) => value),
          ),
        }
      : product
  const reduceMotion = useReducedMotion()
  const sizes = Array.isArray(product?.sizes) ? product.sizes : []
  const { startingPrice, stockStatus } = productAvailability(product)
  return (
    <MotionLink
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 18,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.1,
      }}
      transition={{
        duration: 0.45,
        delay: Math.min(index % 6, 5) * 0.055,
        ease: [0.22, 1, 0.36, 1],
      }}
      to={`/products/${product.slug || product._id}`}
      className="harvest-product group"
    >
      <div className="harvest-product-image">
        <LazyImage
          fit="contain"
          width={640}
          height={640}
          src={product.image}
          alt={displayProduct.name}
          className="product-image-canvas w-full"
          imgClassName="transition-transform duration-300 group-hover:scale-105"
          placeholderClassName="bg-[#edf1e9]"
        />
        <span className="harvest-category">
          <T>{product.category}</T>
        </span>
        <T>
          {product.featured && (
            <span className="harvest-featured">
              <T>Featured</T>
            </span>
          )}
        </T>
      </div>
      <div className="p-5 sm:p-6">
        <p className="harvest-product-brand">
          <T>{product.brand}</T>
        </p>
        <h3
          lang={productTextLanguage(displayProduct.name)}
          className="text-xl font-bold text-primary mt-2 mb-2"
        >
          <T>{displayProduct.name}</T>
        </h3>
        <p className="line-clamp-2 text-sm leading-6 text-primary-600 min-h-12">
          <span lang={productTextLanguage(displayProduct.description)}>
            <T>{displayProduct.description}</T>
          </span>
        </p>
        <div className="flex flex-wrap gap-2 mt-4 min-h-6">
          <T>
            {sizes.slice(0, 3).map((size, index) => (
              <span
                key={index}
                className="text-xs text-primary-600 bg-[#f1f4ed] rounded-md px-2 py-1"
              >
                <bdi dir="auto">
                  <T>{size.size}</T>
                </bdi>
              </span>
            ))}
          </T>
        </div>
        <div className="harvest-product-bottom">
          <div>
            <span className="block text-[11px] text-primary-600 mb-1">
              <T>{startingPrice !== null ? 'Starting from' : 'Ask our team'}</T>
            </span>
            <strong className="text-lg text-primary">
              <T>
                {startingPrice !== null ? formatPrice(startingPrice, locale) : 'Price on request'}
              </T>
            </strong>
          </div>
          <span className="harvest-product-arrow">
            <ArrowUpRight size={21} />
            <span className="sr-only">
              <T>View </T>
              <T>{displayProduct.name}</T>
            </span>
          </span>
        </div>
        <T>
          {stockStatus && (
            <span
              className={`inline-block self-start w-fit whitespace-nowrap rounded-full mt-3 px-2 py-1 text-[10px] font-semibold ${getStockStatusColor(stockStatus)}`}
            >
              <T>{stockStatus}</T>
            </span>
          )}
        </T>
      </div>
    </MotionLink>
  )
})
ProductCard.displayName = 'ProductCard'
export default ProductCard
