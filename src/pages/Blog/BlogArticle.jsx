import { useState, useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { Link } from '../../routing/localizedRouter'
import { useLanguage, T, Localized } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import SEO from '../../components/common/SEO'
import BlogCard from '../../components/blog/BlogCard'
import BlogCategoryIcon from '../../components/blog/BlogCategoryIcon'
import { blogApi } from '../../api/blogApi'
import { BLOG_CATEGORIES, CATEGORY_MAP, READING_TIME_LABEL } from '../../data/blogData'
import { getWhatsAppLink } from '../../utils/helpers'
import {
  trackBlogArticleView,
  trackBlogWhatsAppClick,
} from '../../components/common/GoogleAnalytics'
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  Copy,
  ImageOff,
  MessageCircle,
  Share2,
  ShieldCheck,
  UserRound,
} from 'lucide-react'

const LinkedinIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.size || 14}
    height={props.size || 14}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
)

const FacebookIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.size || 14}
    height={props.size || 14}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
)
import NotFound from '../NotFound/NotFound'
import '../../styles/blog.css'

const formatDate = (iso, locale) => {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(locale === 'ur' ? 'ur-PK' : 'en-PK', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return ''
  }
}

// Extract H2 headings from HTML content for table of contents
const extractHeadings = (html = '') => {
  const matches = [...html.matchAll(/<h2[^>]*id="([^"]*)"[^>]*>(.*?)<\/h2>/gi)]
  return matches.map((m) => ({ id: m[1], text: m[2].replace(/<[^>]*>/g, '') }))
}

export default function BlogArticle() {
  const { slug } = useParams()
  const { locale } = useLanguage()
  const settings = useSiteSettings()
  const [article, setArticle] = useState(null)
  const [related, setRelated] = useState([])
  const [suggested, setSuggested] = useState([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const [suggestionsError, setSuggestionsError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [copied, setCopied] = useState(false)
  const [featuredImageFailed, setFeaturedImageFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setNotFound(false)
    setLoadError(false)
    setRelated([])
    setSuggested([])
    setSuggestionsLoading(false)
    setSuggestionsError(false)
    blogApi
      .getBySlug(slug, { signal: controller.signal })
      .then((res) => {
        const data = res.data.data
        setArticle(data)
        const curated = Array.isArray(data.related)
          ? data.related.filter((post) => post?.slug && post.slug !== data.slug)
          : []
        setRelated(curated)
        trackBlogArticleView(slug)
        if (!data.category) return

        setSuggestionsLoading(true)
        const curatedSlugs = new Set(curated.map((post) => post.slug))
        blogApi
          .list({ category: data.category, page: 1, limit: 6 }, { signal: controller.signal })
          .then((listRes) => {
            if (controller.signal.aborted) return
            const suggestions = Array.isArray(listRes.data.data) ? listRes.data.data : []
            setSuggested(
              suggestions
                .filter(
                  (post) => post?.slug && post.slug !== data.slug && !curatedSlugs.has(post.slug),
                )
                .slice(0, 4),
            )
          })
          .catch(() => {
            if (!controller.signal.aborted) setSuggestionsError(true)
          })
          .finally(() => {
            if (!controller.signal.aborted) setSuggestionsLoading(false)
          })
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        if (err?.response?.status === 404) setNotFound(true)
        else setLoadError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [slug, retryCount])

  useEffect(() => {
    setFeaturedImageFailed(false)
  }, [article?.featuredImage])

  const toc = useMemo(() => extractHeadings(article?.content || ''), [article?.content])

  if (loading) {
    return (
      <div className="container-premium section-padding">
        <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[100, 60, 80, 40, 90, 70].map((w, i) => (
            <div
              key={i}
              style={{
                height: i === 0 ? '2rem' : '1rem',
                width: `${w}%`,
                borderRadius: '0.5rem',
                background: 'rgb(var(--theme-primary-rgb) / 0.08)',
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="container-premium section-padding">
        <div className="blog-error" role="alert">
          <p>
            <T>Could not load this article. Please try again.</T>
          </p>
          <button
            type="button"
            className="blog-error-retry"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            <T>Try again</T>
          </button>
          <Link to="/blog" className="blog-error-back">
            <T>Back to Knowledge Hub</T>
          </Link>
        </div>
      </div>
    )
  }

  if (notFound || !article) return <NotFound />

  const cat = CATEGORY_MAP[article.category]
  const catLabel = cat ? (locale === 'ur' ? cat.labelUr : cat.label) : ''
  const title = (locale === 'ur' && article.translations?.ur?.title) || article.title
  const intro = (locale === 'ur' && article.translations?.ur?.introduction) || article.introduction
  const content = (locale === 'ur' && article.translations?.ur?.content) || article.content
  const faqs =
    (locale === 'ur' && article.translations?.ur?.faqs?.length
      ? article.translations.ur.faqs
      : article.faqs) || []
  const metaTitle =
    (locale === 'ur' && article.translations?.ur?.metaTitle) || article.metaTitle || title
  const metaDesc =
    (locale === 'ur' && article.translations?.ur?.metaDescription) ||
    article.metaDescription ||
    intro

  const pageUrl = typeof window !== 'undefined' ? window.location.href : ''
  const whatsappText = `${title}\n${pageUrl}`
  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`
  const fbLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`
  const liLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`

  const handleCopy = () => {
    navigator.clipboard?.writeText(pageUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const enquiryLink = getWhatsAppLink(
    settings.contact?.whatsapp,
    `Assalamualaikum! I read your article "${title}" and have a question about it.`,
  )

  return (
    <>
      <SEO
        title={metaTitle}
        description={metaDesc}
        keywords={article.keywords?.join(', ')}
        ogType="article"
        article={{
          publishedTime: article.publishedAt,
          modifiedTime: article.lastUpdatedAt || article.updatedAt,
          author: article.author,
          image: article.featuredImage,
          keywords: article.keywords,
        }}
        ogImage={article.featuredImage}
        imageAlt={article.featuredImageAlt || title}
      />

      <main className="blog-article-page">
        <div className="container-premium blog-article-shell">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="blog-breadcrumb">
            <Link to="/">
              <T>Home</T>
            </Link>
            <ChevronRight size={13} aria-hidden="true" />
            <Link to="/blog">
              <T>Knowledge Hub</T>
            </Link>
            <ChevronRight size={13} aria-hidden="true" />
            {cat && (
              <>
                <Link to={`/blog/category/${article.category}`}>{catLabel}</Link>
                <ChevronRight size={13} aria-hidden="true" />
              </>
            )}
            <span aria-current="page" className="blog-breadcrumb-current">
              {title}
            </span>
          </nav>

          <div className="blog-article-layout">
            <article className="blog-article-main">
              <header className="blog-article-header">
                {cat && (
                  <Link to={`/blog/category/${article.category}`} className="blog-article-category">
                    <BlogCategoryIcon slug={article.category} size={15} />
                    {catLabel}
                  </Link>
                )}

                <h1 className="blog-article-title">{title}</h1>

                {intro && <p className="blog-article-deck">{intro}</p>}

                <div className="blog-article-meta">
                  {article.author && (
                    <span className="blog-article-meta-item">
                      <UserRound size={15} aria-hidden="true" />
                      {article.author}
                    </span>
                  )}
                  {article.publishedAt && (
                    <span className="blog-article-meta-item">
                      <CalendarDays size={15} aria-hidden="true" />
                      <time dateTime={article.publishedAt}>
                        {formatDate(article.publishedAt, locale)}
                      </time>
                    </span>
                  )}
                  {article.readingTime && (
                    <span className="blog-article-meta-item">
                      <Clock3 size={15} aria-hidden="true" />
                      {READING_TIME_LABEL(article.readingTime, locale)}
                    </span>
                  )}
                  {article.reviewer && (
                    <span className="blog-article-reviewer">
                      <ShieldCheck size={15} aria-hidden="true" />
                      <span>
                        <T>Reviewed by</T>: {article.reviewer}
                      </span>
                    </span>
                  )}
                </div>
              </header>

              {/* Featured image */}
              {article.featuredImage &&
                (featuredImageFailed ? (
                  <div
                    className="blog-article-image-fallback"
                    role="img"
                    aria-label={article.featuredImageAlt || title}
                  >
                    <ImageOff size={28} aria-hidden="true" />
                    <span>
                      <T>Featured image unavailable</T>
                    </span>
                  </div>
                ) : (
                  <figure className="blog-article-hero-image">
                    <img
                      src={article.featuredImage}
                      alt={article.featuredImageAlt || title}
                      width="1200"
                      height="675"
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      onError={() => setFeaturedImageFailed(true)}
                    />
                  </figure>
                ))}

              {/* Table of Contents */}
              {toc.length > 2 && (
                <nav aria-label="Table of contents" className="blog-toc">
                  <h2>
                    <T>In this article</T>
                  </h2>
                  <ol>
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`}>{h.text}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Article body */}
              {content && (
                <div
                  className="blog-article-content"
                  dangerouslySetInnerHTML={{ __html: content }}
                />
              )}

              {/* FAQs */}
              {faqs.length > 0 && (
                <section className="blog-faqs" aria-label="Frequently asked questions">
                  <h2 className="blog-section-title">
                    <T>Frequently Asked Questions</T>
                  </h2>
                  {faqs.map((faq, i) => (
                    <div key={i} className="blog-faq-item">
                      <p className="blog-faq-question">{faq.question}</p>
                      <p className="blog-faq-answer">{faq.answer}</p>
                    </div>
                  ))}
                </section>
              )}

              {/* Share bar */}
              <div className="blog-share-bar" style={{ marginTop: '2rem' }}>
                <span className="blog-share-label">
                  <Share2 size={14} aria-hidden="true" /> <T>Share</T>:
                </span>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-share-btn blog-share-btn--whatsapp"
                >
                  <MessageCircle size={14} aria-hidden="true" /> WhatsApp
                </a>
                <a
                  href={fbLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-share-btn"
                >
                  <FacebookIcon size={14} /> Facebook
                </a>
                <a
                  href={liLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-share-btn"
                >
                  <LinkedinIcon size={14} /> LinkedIn
                </a>
                <button type="button" onClick={handleCopy} className="blog-share-btn">
                  <Copy size={14} aria-hidden="true" />
                  {copied ? <T>Copied!</T> : <T>Copy link</T>}
                </button>
              </div>

              {/* Enquiry CTA */}
              <div className="blog-cta-box" style={{ marginTop: '2rem' }}>
                <h3>
                  <T>Need crop advice or product recommendations?</T>
                </h3>
                <p>
                  <T>
                    Contact Bismillah Spray Center for expert guidance on pesticides, fertilizers
                    and seeds for your crops.
                  </T>
                </p>
                <a
                  href={enquiryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-cta-btn"
                  onClick={trackBlogWhatsAppClick}
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  <T>Ask on WhatsApp</T>
                </a>
              </div>

              {/* Related articles */}
              {related.length > 0 && (
                <section className="blog-related-section">
                  <h2 className="blog-section-title">
                    <T>Related Articles</T>
                  </h2>
                  <div className="blog-grid blog-related-grid">
                    {related.map((a) => (
                      <BlogCard key={a._id || a.slug} article={a} />
                    ))}
                  </div>
                </section>
              )}
            </article>

            {/* Sidebar */}
            <aside className="blog-sidebar" aria-label="Article sidebar">
              {/* Enquiry box */}
              <div className="blog-cta-box">
                <h3>
                  <T>Have a farming question?</T>
                </h3>
                <p>
                  <T>
                    Our team can help with crop protection, fertilizer selection and pest
                    management.
                  </T>
                </p>
                <a
                  href={enquiryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-cta-btn"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  <T>WhatsApp Us</T>
                </a>
              </div>

              {/* Categories */}
              <div className="blog-sidebar-box">
                <h3>
                  <T>Categories</T>
                </h3>
                <nav aria-label="Blog categories">
                  {[
                    { slug: '', label: 'All Articles', labelUr: 'تمام مضامین' },
                    ...BLOG_CATEGORIES,
                  ].map((c) => (
                    <Link
                      key={c.slug || 'all'}
                      to={c.slug ? `/blog/category/${c.slug}` : '/blog'}
                      className="blog-sidebar-category"
                    >
                      <BlogCategoryIcon slug={c.slug} size={16} />
                      {locale === 'ur' ? c.labelUr : c.label}
                    </Link>
                  ))}
                </nav>
              </div>

              {toc.length > 2 && (
                <div className="blog-sidebar-box">
                  <h3>
                    <T>In this article</T>
                  </h3>
                  <Localized as="nav" aria-label="Article sections" className="grid gap-1.5">
                    {toc.map((heading) => (
                      <a
                        key={heading.id}
                        href={`#${heading.id}`}
                        className="rounded-lg px-2.5 py-2 text-sm leading-6 text-primary/75 transition hover:bg-primary/5 hover:text-primary"
                      >
                        {heading.text}
                      </a>
                    ))}
                  </Localized>
                </div>
              )}

              <div className="blog-sidebar-box">
                <h3>
                  <T>More farming guides</T>
                </h3>
                {suggestionsLoading ? (
                  <Localized
                    as="div"
                    role="status"
                    aria-label="Loading related guides"
                    className="grid gap-3"
                  >
                    {[0, 1, 2].map((item) => (
                      <div
                        key={item}
                        className="h-16 animate-pulse rounded-xl bg-primary/5"
                        aria-hidden="true"
                      />
                    ))}
                  </Localized>
                ) : suggested.length > 0 ? (
                  <div className="grid gap-2.5">
                    {suggested.map((post) => {
                      const postTitle =
                        (locale === 'ur' && post.translations?.ur?.title) || post.title
                      return (
                        <Link
                          key={post._id || post.slug}
                          to={`/blog/${post.slug}`}
                          className="group flex min-w-0 items-center gap-3 rounded-xl border border-primary/10 p-2 transition hover:border-gold/50 hover:bg-primary/5"
                        >
                          {post.featuredImage ? (
                            <img
                              src={post.featuredImage}
                              alt=""
                              loading="lazy"
                              className="h-16 w-20 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg bg-gold/10 text-gold-700">
                              <BlogCategoryIcon slug={post.category} size={20} />
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 block text-sm font-semibold leading-5 text-primary">
                              {postTitle}
                            </span>
                            {post.readingTime && (
                              <span className="mt-1 flex items-center gap-1 text-xs text-primary/65">
                                <Clock3 size={12} aria-hidden="true" />
                                {READING_TIME_LABEL(post.readingTime, locale)}
                              </span>
                            )}
                          </span>
                          <ArrowUpRight
                            size={15}
                            aria-hidden="true"
                            className="shrink-0 text-gold-700 transition group-hover:translate-x-0.5"
                          />
                        </Link>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-primary/70">
                    {suggestionsError ? (
                      <T>More guides are temporarily unavailable.</T>
                    ) : (
                      <T>Browse more practical farming guides.</T>
                    )}
                  </p>
                )}
                <Link
                  to="/blog"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 transition hover:gap-2.5"
                >
                  <T>Browse all guides</T>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              {/* Product links */}
              <div className="blog-sidebar-box">
                <h3>
                  <T>Our Products</T>
                </h3>
                <div className="blog-product-links">
                  {[
                    { label: 'Pesticides & Insecticides', path: '/products?category=Pesticides' },
                    { label: 'Fertilizers', path: '/products?category=Fertilizers' },
                    { label: 'Herbicides', path: '/products?category=Herbicides' },
                    { label: 'Fungicides', path: '/products?category=Fungicides' },
                    { label: 'Seeds', path: '/products?category=Seeds' },
                  ].map((p) => (
                    <Link key={p.path} to={p.path} className="blog-product-link">
                      <ArrowUpRight size={14} aria-hidden="true" />
                      <T>{p.label}</T>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}
