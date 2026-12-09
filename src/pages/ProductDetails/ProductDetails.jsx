import { productTextLanguage } from '../../utils/productPresentation'
import PurchaseTerms from '../../components/common/PurchaseTerms'
import {
  initialProduct,
  localizedProduct,
  preferredPackIndex,
  boundedQuantity,
  productInquiry,
  productPageUrl,
} from '../../utils/productPresentation'
import { responsiveImage, imageAtWidth } from '../../utils/responsiveImages'
import { Localized } from '../../i18n/Language'
import { useLanguage, T, LocalizedInput } from '../../i18n/Language'
import { useQuote } from '../../contexts/QuoteContext'
import api from '../../api/axios'
import { useState, useEffect, useRef } from 'react'
import { useParams, useSearchParams, Link } from '../../routing/localizedRouter'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Copy,
  Expand,
  Leaf,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import SEO from '../../components/common/SEO'
import ProductCard from '../../components/cards/ProductCard'
import TestimonialForm from '../../components/forms/TestimonialForm'
import { SkeletonText, SkeletonImage } from '../../components/loaders/SkeletonLoader'
import { useProducts } from '../../hooks/useProducts'
import {
  formatPrice,
  getWhatsAppLink,
  getPhoneLink,
  getStockStatusColor,
} from '../../utils/helpers'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import './productDetails.css'
const ProductDetails = () => {
  const { locale } = useLanguage()
  const { id } = useParams()
  const { add } = useQuote()
  const [searchParams, setSearchParams] = useSearchParams()
  const [added, setAdded] = useState(false)
  const [reviews, setReviews] = useState([])
  const bootstrap = useRef({ product: initialProduct(id), expires: Date.now() + 60000 })
  const [product, setProduct] = useState(bootstrap.current.product)
  const [quantity, setQuantity] = useState(() => boundedQuantity(searchParams.get('qty')))
  const [relatedProducts, setRelatedProducts] = useState([])
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(() => {
    const seed = bootstrap.current.product
    const requested = seed?.sizes?.findIndex((pack) => pack.size === searchParams.get('pack')) ?? -1
    return requested >= 0 ? requested : preferredPackIndex(seed || {})
  })
  const [activeImage, setActiveImage] = useState(0)
  const [imageFailed, setImageFailed] = useState(false)
  const [loading, setLoading] = useState(!bootstrap.current.product)
  const [error, setError] = useState(null)
  const [copyStatus, setCopyStatus] = useState('')
  const copyTimer = useRef(null)
  const zoomDialog = useRef(null)
  const reduceMotion = useReducedMotion()
  const { fetchProductById, fetchRelatedProducts } = useProducts(
    {},
    {
      enabled: false,
    },
  )
  const { contact } = useSiteSettings()
  useEffect(() => {
    let current = true
    const loadProduct = async () => {
      const seed =
        bootstrap.current.expires > Date.now() &&
        [bootstrap.current.product?.slug, bootstrap.current.product?._id].includes(id)
          ? bootstrap.current.product
          : null
      setLoading(!seed)
      setQuantity(boundedQuantity(new URLSearchParams(window.location.search).get('qty')))
      setAdded(false)
      setReviews([])
      setError(null)
      setSelectedSizeIndex(0)
      setActiveImage(0)
      setImageFailed(false)
      setCopyStatus('')
      setRelatedProducts([])
      clearTimeout(copyTimer.current)
      try {
        const data = seed || (await fetchProductById(id))
        if (!current) return
        if (!data) {
          setError('This product could not be found.')
          return
        }
        setProduct(data)
        setLoading(false)
        const requestedPack = new URLSearchParams(window.location.search).get('pack')
        const requestedIndex = data.sizes?.findIndex((pack) => pack.size === requestedPack) ?? -1
        const availableIndex = requestedIndex >= 0 ? requestedIndex : preferredPackIndex(data)
        if (availableIndex >= 0) setSelectedSizeIndex(availableIndex)
        api
          .get('/testimonials/approved', {
            params: {
              productId: data._id,
              limit: 100,
            },
            _skipCache: true,
          })
          .then((response) => {
            if (current) setReviews(response.data.data)
          })
          .catch(() => {})
        const related = await fetchRelatedProducts(id, 4)
        if (current) setRelatedProducts(related)
      } catch (err) {
        if (current) setError(err.message || 'We could not load this product.')
      } finally {
        if (current) setLoading(false)
      }
    }
    loadProduct()
    window.scrollTo(0, 0)
    return () => {
      current = false
      clearTimeout(copyTimer.current)
    }
  }, [id, fetchProductById, fetchRelatedProducts])
  const copyLink = async () => {
    clearTimeout(copyTimer.current)
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopyStatus('Link copied')
    } catch {
      setCopyStatus('Could not copy. Please copy the address from your browser.')
    }
    copyTimer.current = setTimeout(() => setCopyStatus(''), 3500)
  }
  if (loading)
    return (
      <Localized
        as="div"
        className="product-detail-page pd-loading container-premium"
        aria-label="Loading product"
        aria-busy="true"
      >
        <div className="pd-main-grid">
          <SkeletonImage className="h-[480px] rounded-3xl" />
          <div className="space-y-6 pt-8">
            <SkeletonText lines={1} className="h-10" />
            <SkeletonText lines={3} />
            <SkeletonText lines={2} />
            <SkeletonText lines={1} className="h-14" />
          </div>
        </div>
      </Localized>
    )
  if (error || !product)
    return (
      <div className="product-detail-page pd-error container-premium">
        <SEO title="Product unavailable" noIndex />
        <Package size={42} />
        <h1>
          <T>Product unavailable</T>
        </h1>
        <p>
          <T>{error || 'This product could not be found.'}</T>
        </p>
        <Link to="/products" className="pd-action">
          <ArrowLeft size={18} />
          <T> Back to products</T>
        </Link>
      </div>
    )
  const displayProduct = localizedProduct(product, locale)
  const sizes = Array.isArray(product.sizes) ? product.sizes : []
  const selectedSize = sizes[selectedSizeIndex]
  const selectedStock = selectedSize?.stockStatus || product.stockStatus
  const canQuote = selectedSize && selectedStock !== 'Out of Stock'
  const numericPrice = Number(selectedSize?.price ?? product.minPrice)
  const hasPrice = Number.isFinite(numericPrice) && numericPrice > 0
  const images = [
    ...new Set(
      [product.image, ...(Array.isArray(product.images) ? product.images : [])].filter(Boolean),
    ),
  ]
  const image = images[activeImage]
  const rating = Math.min(5, Math.max(0, Number(product.ratings?.average) || 0))
  const reviewCount = Number(product.ratings?.count) || 0
  const usage =
    typeof displayProduct.usage === 'string'
      ? displayProduct.usage
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
      : []
  const inquiry = getWhatsAppLink(
    contact.whatsapp,
    productInquiry({
      product,
      pack: selectedSize,
      quantity,
      locale,
      base: import.meta.env.VITE_SITE_URL,
    }),
  )
  const entrance = {
    initial: reduceMotion
      ? false
      : {
          opacity: 0,
          y: 16,
        },
    animate: {
      opacity: 1,
      y: 0,
    },
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  }
  const saveSelection = (pack, count) => {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        if (pack?.size) params.set('pack', pack.size)
        if (boundedQuantity(count) > 1) params.set('qty', String(boundedQuantity(count)))
        else params.delete('qty')
        return params
      },
      { replace: true },
    )
  }
  const changeImage = (index) => {
    setActiveImage(index)
    setImageFailed(false)
  }
  return (
    <div className="product-detail-page">
      <SEO
        canonical={productPageUrl(product, locale, import.meta.env.VITE_SITE_URL)}
        title={displayProduct.name}
        description={displayProduct.description}
        keywords={`${displayProduct.name}, ${product.brand}, ${product.category}, agricultural products, ${contact.address}`}
        product={{
          name: displayProduct.name,
          description: displayProduct.description,
          brand: product.brand,
          image: product.image,
          price: hasPrice ? numericPrice : undefined,
          ratings: product.ratings,
          reviews,
          currency: 'PKR',
          availability:
            selectedStock !== 'Out of Stock'
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
        }}
      />
      <div className="container-premium">
        <Localized as="nav" className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/products">
            <ArrowLeft size={15} />
            <T> All products</T>
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link to={`/products?category=${encodeURIComponent(product.category || '')}`}>
            <T>{product.category || 'Catalog'}</T>
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">
            <T>{displayProduct.name}</T>
          </span>
        </Localized>

        <Localized as="section" className="pd-main-grid" aria-label="Product details">
          <motion.div {...entrance} className="pd-gallery">
            <div className="pd-image-stage">
              <div className="pd-image-badges">
                <span>
                  <Leaf size={13} /> <T>{product.category}</T>
                </span>
                <T>
                  {product.featured && (
                    <span className="pd-featured">
                      <Star size={12} />
                      <T> Featured</T>
                    </span>
                  )}
                </T>
              </div>
              <T>
                {image && !imageFailed ? (
                  <Localized
                    as="button"
                    type="button"
                    className="pd-image-button"
                    onClick={() => zoomDialog.current?.showModal()}
                    aria-label={`Enlarge image of ${displayProduct.name}`}
                  >
                    <Localized
                      as="img"
                      key={image}
                      {...responsiveImage(
                        image,
                        '(min-width: 1024px) 50vw, 100vw',
                        [480, 768, 1200, 1600, 2400],
                      )}
                      width="1200"
                      height="1200"
                      decoding="async"
                      alt={displayProduct.name}
                      onError={() => setImageFailed(true)}
                      fetchpriority="high"
                    />
                  </Localized>
                ) : (
                  <div className="pd-no-image">
                    <Package size={56} strokeWidth={1} />
                    <span>
                      <T>Product image unavailable</T>
                    </span>
                  </div>
                )}
              </T>
              <T>
                {image && !imageFailed && (
                  <span className="pd-zoom-hint">
                    <Expand size={14} />
                    <T> Click image to expand</T>
                  </span>
                )}
              </T>
              <span className="pd-image-count">
                <T>{images.length ? `${activeImage + 1} / ${images.length}` : 'No image'}</T>
              </span>
            </div>
            <T>
              {images.length > 1 && (
                <Localized
                  as="div"
                  className="pd-thumbnails"
                  role="group"
                  aria-label="Product images"
                >
                  <T>
                    {images.map((src, index) => (
                      <Localized
                        as="button"
                        key={src}
                        type="button"
                        onClick={() => changeImage(index)}
                        aria-label={`View product image ${index + 1}`}
                        aria-pressed={activeImage === index}
                      >
                        <Localized
                          as="img"
                          src={imageAtWidth(src, 160)}
                          width="80"
                          height="80"
                          decoding="async"
                          alt=""
                          loading="lazy"
                        />
                      </Localized>
                    ))}
                  </T>
                </Localized>
              )}
            </T>
            <div className="pd-gallery-caption">
              <ShieldCheck size={16} />
              <span>
                <T>Shop with confidence. Ask our team about this product.</T>
              </span>
            </div>
          </motion.div>

          <motion.div
            {...entrance}
            transition={{
              ...entrance.transition,
              delay: reduceMotion ? 0 : 0.1,
            }}
            className="pd-summary"
          >
            <div className="pd-meta">
              <Link
                to={`/products?brand=${encodeURIComponent(product.brand || '')}`}
                className="pd-brand"
              >
                <T>{product.brand || 'Our collection'}</T>
              </Link>
              <span className={`pd-stock ${getStockStatusColor(selectedStock)}`}>
                <span />
                <T>{selectedStock || 'Ask about availability'}</T>
              </span>
            </div>
            <h1 lang={productTextLanguage(displayProduct.name)}>
              <T>{displayProduct.name}</T>
            </h1>
            <a href="#product-feedback" className="pd-rating">
              <Localized as="span" className="pd-stars" aria-label={`${rating} out of 5 stars`}>
                <T>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={14}
                      fill={star <= Math.round(rating) ? 'currentColor' : 'none'}
                    />
                  ))}
                </T>
              </Localized>
              <span>
                <T>
                  {reviewCount > 0
                    ? `${rating.toFixed(1)} (${reviewCount} reviews)`
                    : 'Be the first to share your experience'}
                </T>
              </span>
              <ChevronRight size={13} />
            </a>
            <p className="pd-description">
              <span lang={productTextLanguage(displayProduct.description)}>
                <T>{displayProduct.description}</T>
              </span>
            </p>
            <div className="pd-price-block" aria-live="polite" aria-atomic="true">
              <span className="pd-label">
                <T>{hasPrice ? 'Your price' : 'Let’s find the right option'}</T>
              </span>
              <div className="pd-price">
                <T>{hasPrice ? formatPrice(numericPrice, locale) : 'Price on request'}</T>
                <T>
                  {hasPrice && (
                    <span>
                      <T>/ </T>
                      <T>{selectedSize?.size || 'unit'}</T>
                    </span>
                  )}
                </T>
              </div>
              <p>
                <T>For availability and bulk pricing, speak with our team.</T>
              </p>
            </div>

            <T>
              {sizes.length > 0 && (
                <fieldset className="pd-size-picker">
                  <legend>
                    <T>Choose your pack size </T>
                    <span>
                      <T>{sizes.length}</T> <T>{sizes.length === 1 ? 'option' : 'options'}</T>
                    </span>
                  </legend>
                  <div className="pd-size-options">
                    <T>
                      {sizes.map((size, index) => (
                        <label
                          key={`${size.size}-${index}`}
                          className={selectedSizeIndex === index ? 'pd-size-selected' : ''}
                        >
                          <LocalizedInput
                            type="radio"
                            name="pack-size"
                            value={index}
                            checked={selectedSizeIndex === index}
                            onChange={() => {
                              setSelectedSizeIndex(index)
                              saveSelection(size, quantity)
                              setAdded(false)
                            }}
                          />
                          <span>
                            <strong>
                              <bdi dir="auto">
                                <T>{size.size}</T>
                              </bdi>
                            </strong>
                            <small>
                              <T>{size.stockStatus || product.stockStatus}</T>
                              <T> · </T>
                              <T>
                                {Number(size.price) > 0
                                  ? formatPrice(Number(size.price), locale)
                                  : 'Ask for price'}
                              </T>
                            </small>
                          </span>
                          <span className="pd-radio-mark">
                            <T>
                              {selectedSizeIndex === index && <Check size={12} strokeWidth={3} />}
                            </T>
                          </span>
                        </label>
                      ))}
                    </T>
                  </div>
                </fieldset>
              )}
            </T>

            <label className="pd-quantity">
              <T>Quantity</T>
              <LocalizedInput
                name="quantity"
                type="number"
                inputMode="numeric"
                min="1"
                max="999"
                step="1"
                placeholder="e.g., 1"
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value)
                  setAdded(false)
                  if (/^[1-9]\d{0,2}$/.test(event.target.value))
                    saveSelection(selectedSize, event.target.value)
                }}
                onBlur={() => {
                  setQuantity(boundedQuantity(quantity))
                  saveSelection(selectedSize, quantity)
                }}
              />
            </label>
            <div className="pd-quote-actions">
              <button
                className="harvest-button"
                disabled={!canQuote || added}
                onClick={() => {
                  add(product, selectedSize, boundedQuantity(quantity))
                  setAdded(true)
                }}
              >
                <T>{added ? 'Added to quote' : canQuote ? 'Add to quote' : 'Pack unavailable'}</T>
              </button>
              <Link to="/quote">
                <T>View quote basket</T>
              </Link>
            </div>
            <div className="pd-actions">
              <a
                href={inquiry}
                target="_blank"
                rel="noopener noreferrer"
                className="pd-action pd-action-primary"
              >
                <FaWhatsapp size={20} />
                <T> Inquire on WhatsApp </T>
                <ArrowUpRight size={18} />
              </a>
              <Localized
                as="button"
                type="button"
                className="pd-copy"
                onClick={copyLink}
                aria-label="Copy product link"
              >
                <T>{copyStatus === 'Link copied' ? <Check size={19} /> : <Copy size={19} />}</T>
              </Localized>
            </div>
            <p className="pd-copy-status" role="status">
              <T>{copyStatus}</T>
            </p>
            <div className="pd-advisor">
              <span className="pd-advisor-icon">
                <MessageCircle size={21} />
              </span>
              <div>
                <strong>
                  <T>Not sure if it’s right for your crop?</T>
                </strong>
                <p>
                  <T>Get help choosing the right product.</T>
                </p>
              </div>
              <Localized as={Link} to="/contact" aria-label="Contact a crop advisor">
                <ArrowUpRight size={20} />
              </Localized>
            </div>
            <div className="pd-summary-note">
              <BadgeCheck size={15} />
              <T> Product guidance from your local agricultural team</T>
            </div>
          </motion.div>
        </Localized>

        <div className="pd-benefits">
          <T>
            {[
              {
                icon: ShieldCheck,
                title: 'Genuine products',
                text: 'Trusted agricultural brands',
              },
              {
                icon: Truck,
                title: 'Delivery options',
                text: 'Ask about your location',
              },
              {
                icon: Leaf,
                title: 'Local expertise',
                text: 'Support for your growing season',
              },
              {
                icon: Phone,
                title: 'A real conversation',
                text: 'Talk directly to our team',
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon size={23} strokeWidth={1.5} />
                <span>
                  <strong>
                    <T>{title}</T>
                  </strong>
                  <small>
                    <T>{text}</T>
                  </small>
                </span>
              </div>
            ))}
          </T>
        </div>

        <Localized as="nav" className="pd-section-nav" aria-label="Product information">
          <a href="#product-overview">
            <T>Overview</T>
          </a>
          <T>
            {usage.length > 0 && (
              <a href="#product-usage">
                <T>How to use</T>
              </a>
            )}
          </T>
          <a href="#product-feedback">
            <T>Share your experience</T>
          </a>
        </Localized>
        <section id="product-overview" className="pd-information">
          <div>
            <p className="pd-eyebrow">
              <T>KNOW YOUR PRODUCT</T>
            </p>
            <h2>
              <T>A closer look.</T>
            </h2>
            <p className="pd-overview-description">
              <T>{displayProduct.description}</T>
            </p>
            <dl className="pd-specs">
              <T>
                {[
                  ['Brand', product.brand],
                  ['Category', product.category],
                  ['Availability', selectedStock],
                  ['Active ingredient', product.activeIngredient],
                  ['Formulation', product.formulation],
                  ['Crops', product.crops?.join(', ')],
                  ['Target problems', product.targetProblems?.join(', ')],
                  ['Pack sizes', sizes.map((size) => size.size).join(', ')],
                ]
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label}>
                      <dt>
                        <T>{label}</T>
                      </dt>
                      <dd>
                        <T>{value}</T>
                      </dd>
                    </div>
                  ))}
              </T>
            </dl>
          </div>
          <aside className="pd-help-card">
            <Leaf size={32} strokeWidth={1.3} />
            <p className="pd-eyebrow">
              <T>BETTER DECISIONS. BETTER GROWTH.</T>
            </p>
            <h3>
              <T>A little guidance goes a long way.</T>
            </h3>
            <p>
              <T>
                Tell us what you’re growing and what you’re seeing in the field. We’ll help you
                understand your options.
              </T>
            </p>
            <a href={getPhoneLink(contact.phone)}>
              <T>Speak with our team </T>
              <ArrowUpRight size={17} />
            </a>
          </aside>
        </section>

        <T>
          {usage.length > 0 && (
            <section id="product-usage" className="pd-usage">
              <div>
                <p className="pd-eyebrow">
                  <T>GETTING STARTED</T>
                </p>
                <h2>
                  <T>How to use</T>
                </h2>
                <p>
                  <T>Follow the product label and the guidance supplied with your pack.</T>
                </p>
              </div>
              <ol>
                <T>
                  {usage.map((line, index) => (
                    <li key={index}>
                      <span>
                        <T>{String(index + 1).padStart(2, '0')}</T>
                      </span>
                      <p>
                        <T>{line}</T>
                      </p>
                    </li>
                  ))}
                </T>
              </ol>
            </section>
          )}
        </T>
        <T>
          {product.labelUrl && /^https:\/\//i.test(product.labelUrl) && (
            <p className="workflow-card">
              <a href={product.labelUrl} target="_blank" rel="noopener noreferrer">
                <T>View manufacturer label</T>
              </a>
            </p>
          )}
        </T>
        <T>
          {reviews.length > 0 && (
            <Localized as="section" className="workflow-card" aria-label="Approved product reviews">
              <h2>
                <T>Farmer reviews</T>
              </h2>
              <T>
                {reviews.map((review) => (
                  <article className="review-entry" key={review._id}>
                    <strong>
                      <T>{review.name}</T>
                    </strong>
                    <span>
                      <T> · </T>
                      <T>{review.rating}</T>
                      <T>/5</T>
                    </span>
                    <p>
                      <T>{review.message}</T>
                    </p>
                  </article>
                ))}
              </T>
            </Localized>
          )}
        </T>
        <div className="pd-mobile-action">
          <span className="pd-mobile-summary">
            <strong>
              <bdi dir="auto">
                <T>{hasPrice ? formatPrice(numericPrice, locale) : 'Ask for price'}</T>
              </bdi>
            </strong>
            <span>
              <bdi dir="auto">
                <T>{selectedSize?.size}</T>
              </bdi>
              {selectedStock === 'Out of Stock' && (
                <>
                  <span aria-hidden="true"> · </span>
                  <T>Pack unavailable</T>
                </>
              )}
            </span>
          </span>
          {added ? (
            <Link to="/quote">
              <T>View quote basket</T>
            </Link>
          ) : (
            <button
              type="button"
              disabled={!canQuote}
              onClick={() => {
                add(product, selectedSize, boundedQuantity(quantity))
                setAdded(true)
              }}
            >
              <T>Add to quote</T>
            </button>
          )}
        </div>
        <section id="product-feedback" className="pd-feedback">
          <div className="pd-feedback-intro">
            <p className="pd-eyebrow">
              <T>FROM YOUR FIELD</T>
            </p>
            <h2>
              <T>Your experience matters.</T>
            </h2>
            <p>
              <T>Used </T>
              <T>{displayProduct.name}</T>
              <T>? Share what you think and help other farmers make informed choices.</T>
            </p>
            <Localized
              as="aside"
              className="pd-feedback-guide"
              aria-label="Tips for writing your review"
            >
              <div className="pd-feedback-guide-heading">
                <span>
                  <MessageCircle size={23} strokeWidth={1.5} />
                </span>
                <div>
                  <p className="pd-eyebrow">
                    <T>A HELPFUL REVIEW STARTS HERE</T>
                  </p>
                  <h3>
                    <T>Tell us about your season.</T>
                  </h3>
                </div>
              </div>
              <ol>
                <T>
                  {[
                    {
                      icon: Leaf,
                      title: 'What were you growing?',
                      text: 'Mention your crop, location, and the challenge you wanted to address.',
                    },
                    {
                      icon: Package,
                      title: 'How did you use the product?',
                      text: 'Share the pack size, when you applied it, and how long you have used it.',
                    },
                    {
                      icon: Star,
                      title: 'What was your experience?',
                      text: 'Describe what you noticed, what worked well, and what could be better.',
                    },
                  ].map(({ icon: Icon, title, text }, index) => (
                    <li key={title}>
                      <span className="pd-feedback-tip-icon">
                        <Icon size={20} strokeWidth={1.5} />
                      </span>
                      <div>
                        <span className="pd-feedback-step">
                          <T>0</T>
                          <T>{index + 1}</T>
                        </span>
                        <h4>
                          <T>{title}</T>
                        </h4>
                        <p>
                          <T>{text}</T>
                        </p>
                      </div>
                    </li>
                  ))}
                </T>
              </ol>
              <div className="pd-feedback-guide-note">
                <ShieldCheck size={19} />
                <p>
                  <T>
                    Your honest opinion helps other farmers. Feedback is reviewed before it appears
                    on the website.
                  </T>
                </p>
              </div>
            </Localized>
          </div>
          <div className="pd-feedback-response">
            <PurchaseTerms />
            <TestimonialForm
              key={product._id || id}
              productId={product._id || id}
              productName={displayProduct.name}
            />
          </div>
        </section>
        <T>
          {relatedProducts.length > 0 && (
            <section className="pd-related">
              <div className="pd-related-heading">
                <div>
                  <p className="pd-eyebrow">
                    <T>KEEP EXPLORING</T>
                  </p>
                  <h2>
                    <T>More for your field.</T>
                  </h2>
                </div>
                <Link to={`/products?category=${encodeURIComponent(product.category || '')}`}>
                  <T>Explore products </T>
                  <ArrowUpRight size={18} />
                </Link>
              </div>
              <div className="pd-related-grid">
                <T>
                  {relatedProducts.map((related, index) => (
                    <ProductCard key={related._id} product={related} index={index} />
                  ))}
                </T>
              </div>
            </section>
          )}
        </T>
      </div>
      <Localized
        as="dialog"
        ref={zoomDialog}
        className="pd-zoom-dialog"
        aria-label={`${displayProduct.name} enlarged image`}
        onClick={(event) => {
          if (event.target === event.currentTarget) zoomDialog.current?.close()
        }}
      >
        <div className="pd-zoom-content">
          <Localized
            as="button"
            type="button"
            onClick={() => zoomDialog.current?.close()}
            aria-label="Close enlarged image"
          >
            <X size={24} />
          </Localized>
          <Localized as="img" src={image} alt={displayProduct.name} />
          <p>
            <T>{displayProduct.name}</T>
          </p>
        </div>
      </Localized>
    </div>
  )
}
export default ProductDetails
