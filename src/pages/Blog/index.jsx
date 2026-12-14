import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Link } from '../../routing/localizedRouter'
import { useLanguage, T } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import SEO from '../../components/common/SEO'
import BlogCard from '../../components/blog/BlogCard'
import BlogCategoryIcon from '../../components/blog/BlogCategoryIcon'
import { blogApi } from '../../api/blogApi'
import { BLOG_CATEGORIES, BLOG_META } from '../../data/blogData'
import { getWhatsAppLink } from '../../utils/helpers'
import { Search, ChevronLeft, ChevronRight, BookOpen, MessageCircle } from 'lucide-react'
import '../../styles/blog.css'

const LIMIT = 9

export default function BlogIndex() {
  const { locale } = useLanguage()
  const settings = useSiteSettings()
  const [searchParams, setSearchParams] = useSearchParams()

  const categoryParam = searchParams.get('category') || ''
  const rawPage = Number(searchParams.get('page') || 1)
  const pageParam = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1
  const searchParam = searchParams.get('search') || ''

  const [articles, setArticles] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState(searchParam)
  const [loadError, setLoadError] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const fetchArticles = async () => {
      setLoading(true)
      setLoadError(false)
      try {
        const params = { limit: LIMIT, page: pageParam }
        if (categoryParam) params.category = categoryParam
        if (searchParam) params.search = searchParam
        const res = await blogApi.list(params, { signal: controller.signal })
        setArticles(res.data.data || [])
        setPagination(res.data.pagination || null)
      } catch {
        if (!controller.signal.aborted) {
          setArticles([])
          setPagination(null)
          setLoadError(true)
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchArticles()
    return () => controller.abort()
  }, [categoryParam, pageParam, searchParam, retryCount])

  useEffect(() => {
    setSearchInput(searchParam)
  }, [searchParam])

  const handleSearch = (e) => {
    e.preventDefault()
    const next = new URLSearchParams(searchParams)
    if (searchInput.trim()) next.set('search', searchInput.trim())
    else next.delete('search')
    next.delete('page')
    setSearchParams(next)
  }

  const setPage = (p) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(p))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const heading = locale === 'ur' ? BLOG_META.headingUr : BLOG_META.heading
  const description = locale === 'ur' ? BLOG_META.descriptionUr : BLOG_META.description
  const whatsappLink = getWhatsAppLink(
    settings.contact?.whatsapp,
    'Assalamualaikum! I need farming advice from Bismillah Spray Center.',
  )

  const featured = articles[0]?.featured ? articles[0] : null
  const rest = featured ? articles.slice(1) : articles

  return (
    <>
      <SEO
        title={BLOG_META.metaTitle}
        description={BLOG_META.metaDescription}
        keywords="wheat farming Pakistan, fertilizer guide, pest control crops, agriculture knowledge hub"
        ogType="website"
      />

      {/* Hero */}
      <section className="page-header blog-landing-hero">
        <div className="container-premium page-header-content blog-landing-content">
          <nav aria-label="Breadcrumb" className="page-header-breadcrumb">
            <Link to="/">
              <T>Home</T>
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">
              <T>Agriculture Knowledge Hub</T>
            </span>
          </nav>
          <div className="page-header-eyebrow blog-landing-eyebrow">
            <BookOpen size={15} aria-hidden="true" />
            <T>Practical knowledge for better farming</T>
          </div>
          <h1>{heading}</h1>
          <p className="page-header-description">{description}</p>

          <div className="page-header-search blog-landing-search">
            <form onSubmit={handleSearch} role="search" aria-label="Search articles">
              <div className="blog-search-inner">
                <Search
                  size={16}
                  aria-hidden="true"
                  style={{ color: 'var(--theme-muted)', flexShrink: 0 }}
                />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={
                    locale === 'ur'
                      ? 'مضامین تلاش کریں...'
                      : 'Search farming guides, pest control, fertilizers...'
                  }
                  aria-label={locale === 'ur' ? 'مضامین تلاش کریں' : 'Search articles'}
                  maxLength={100}
                />
                <button type="submit" className="blog-search-btn" aria-label="Search">
                  <Search size={15} aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <main className="container-premium section-padding blog-index-main">
        <div className="blog-topic-heading">
          <div>
            <p className="blog-section-kicker">
              <T>Explore the knowledge hub</T>
            </p>
            <h2 className="blog-section-title">
              <T>Browse by topic</T>
            </h2>
          </div>
          {pagination?.totalItems > 0 && (
            <span className="blog-result-count">
              {pagination.totalItems} <T>practical guides</T>
            </span>
          )}
        </div>

        <nav aria-label="Blog categories" className="blog-category-nav">
          <Link to="/blog" className={`blog-category-pill${!categoryParam ? ' is-active' : ''}`}>
            <BookOpen size={15} aria-hidden="true" />
            <T>All Topics</T>
          </Link>
          {BLOG_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/blog/category/${cat.slug}`}
              className={`blog-category-pill${categoryParam === cat.slug ? ' is-active' : ''}`}
            >
              <BlogCategoryIcon slug={cat.slug} size={15} />
              {locale === 'ur' ? cat.labelUr : cat.label}
            </Link>
          ))}
        </nav>

        {/* Active search/category label */}
        {(searchParam || categoryParam) && (
          <p className="blog-active-filter">
            {searchParam && (
              <>
                <T>Results for</T>: <strong>&quot;{searchParam}&quot;</strong>{' '}
              </>
            )}
            {categoryParam && !searchParam && (
              <>
                <T>Category</T>:{' '}
                <strong>
                  {
                    BLOG_CATEGORIES.find((c) => c.slug === categoryParam)?.[
                      locale === 'ur' ? 'labelUr' : 'label'
                    ]
                  }
                </strong>
              </>
            )}{' '}
            <button
              type="button"
              onClick={() => {
                setSearchInput('')
                setSearchParams(new URLSearchParams())
              }}
              className="blog-filter-clear"
            >
              <T>Clear</T>
            </button>
          </p>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="blog-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="blog-skeleton-card">
                <div className="blog-skeleton-image" />
                <div className="blog-skeleton-body">
                  <div className="blog-skeleton-line blog-skeleton-line--short" />
                  <div className="blog-skeleton-line blog-skeleton-line--long" />
                  <div className="blog-skeleton-line blog-skeleton-line--medium" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Articles */}
        {!loading && loadError && (
          <div className="blog-error" role="alert">
            <p>
              <T>Could not load articles. Please try again.</T>
            </p>
            <button
              type="button"
              className="blog-error-retry"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              <T>Try again</T>
            </button>
          </div>
        )}

        {!loading && !loadError && articles.length === 0 && (
          <div className="blog-empty-state">
            <BookOpen
              size={40}
              style={{ margin: '0 auto 1rem', opacity: 0.4 }}
              aria-hidden="true"
            />
            <p style={{ fontWeight: 600 }}>
              <T>No articles found</T>
            </p>
            <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
              <T>Try a different search or category.</T>
            </p>
          </div>
        )}

        {!loading && articles.length > 0 && (
          <>
            <div className="blog-results-heading">
              <h2>
                <T>{searchParam ? 'Search results' : 'Latest farming guides'}</T>
              </h2>
              {searchParam && <span>&quot;{searchParam}&quot;</span>}
            </div>
            <div className="blog-grid">
              {featured && !searchParam && pageParam === 1 && !categoryParam && (
                <BlogCard article={featured} featured />
              )}
              {(searchParam || categoryParam || pageParam > 1 ? articles : rest).map((article) => (
                <BlogCard key={article._id || article.slug} article={article} />
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <nav aria-label="Blog pagination" className="blog-pagination">
            <button
              type="button"
              className="blog-pagination-btn"
              onClick={() => setPage(pageParam - 1)}
              disabled={!pagination.hasPrevPage}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter((p) => Math.abs(p - pageParam) <= 2)
              .map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`blog-pagination-btn${p === pageParam ? ' is-active' : ''}`}
                  onClick={() => setPage(p)}
                  aria-label={`Page ${p}`}
                  aria-current={p === pageParam ? 'page' : undefined}
                >
                  {p}
                </button>
              ))}
            <button
              type="button"
              className="blog-pagination-btn"
              onClick={() => setPage(pageParam + 1)}
              disabled={!pagination.hasNextPage}
              aria-label="Next page"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </nav>
        )}

        {/* WhatsApp CTA */}
        <div className="blog-index-cta">
          <div>
            <p className="blog-index-cta-title">
              <T>Have a farming question?</T>
            </p>
            <p className="blog-index-cta-copy">
              <T>
                Contact our team on WhatsApp for crop advice, product recommendations and pricing.
              </T>
            </p>
          </div>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="blog-cta-btn"
            style={{ flexShrink: 0 }}
          >
            <MessageCircle size={16} aria-hidden="true" />
            <T>Ask on WhatsApp</T>
          </a>
        </div>
      </main>
    </>
  )
}
