import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Link } from '../../routing/localizedRouter'
import { useLanguage, T } from '../../i18n/Language'
import SEO from '../../components/common/SEO'
import BlogCard from '../../components/blog/BlogCard'
import BlogCategoryIcon from '../../components/blog/BlogCategoryIcon'
import { blogApi } from '../../api/blogApi'
import { BLOG_CATEGORIES, CATEGORY_MAP } from '../../data/blogData'
import { ChevronRight, ChevronLeft, BookOpen } from 'lucide-react'
import NotFound from '../NotFound/NotFound'
import '../../styles/blog.css'

const LIMIT = 9

export default function BlogCategory() {
  const { slug } = useParams()
  const { locale } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()
  const rawPage = Number(searchParams.get('page') || 1)
  const pageParam = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1

  const [articles, setArticles] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  const cat = CATEGORY_MAP[slug]

  useEffect(() => {
    if (!cat) return
    const controller = new AbortController()
    setLoading(true)
    setLoadError(false)
    blogApi
      .list({ category: slug, page: pageParam, limit: LIMIT }, { signal: controller.signal })
      .then((res) => {
        setArticles(res.data.data || [])
        setPagination(res.data.pagination || null)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setArticles([])
          setPagination(null)
          setLoadError(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [slug, pageParam, cat, retryCount])

  if (!cat) return <NotFound />

  const label = locale === 'ur' ? cat.labelUr : cat.label
  const setPage = (p) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(p))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <SEO
        title={`${label} – Agriculture Knowledge Hub | Bismillah Spray Center`}
        description={cat.description}
        keywords={`${cat.label.toLowerCase()} Pakistan, agriculture ${cat.label.toLowerCase()}, farming guides Pakistan`}
      />

      <section className="page-header blog-category-hero">
        <div className="container-premium page-header-content blog-category-hero-content">
          <nav aria-label="Breadcrumb" className="page-header-breadcrumb">
            <Link to="/">
              <T>Home</T>
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to="/blog">
              <T>Knowledge Hub</T>
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">{label}</span>
          </nav>
          <div className="page-header-eyebrow">
            <BlogCategoryIcon slug={slug} size={15} /> <T>Farming topic</T>
          </div>
          <h1>{label}</h1>
          <p className="page-header-description">{cat.description}</p>
        </div>
      </section>

      <main className="container-premium section-padding blog-index-main">
        <nav aria-label="Other categories" className="blog-category-nav">
          <Link to="/blog" className="blog-category-pill">
            <BookOpen size={15} aria-hidden="true" />
            <T>All Topics</T>
          </Link>
          {BLOG_CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to={`/blog/category/${c.slug}`}
              className={`blog-category-pill${c.slug === slug ? ' is-active' : ''}`}
              aria-current={c.slug === slug ? 'page' : undefined}
            >
              <BlogCategoryIcon slug={c.slug} size={15} />
              {locale === 'ur' ? c.labelUr : c.label}
            </Link>
          ))}
        </nav>

        {loading && (
          <div className="blog-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="blog-skeleton-card blog-skeleton-card--compact" />
            ))}
          </div>
        )}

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
              <T>No articles in this category yet.</T>
            </p>
            <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
              <T>Check back soon for new farming guides.</T>
            </p>
          </div>
        )}

        {!loading && articles.length > 0 && (
          <>
            <div className="blog-results-heading">
              <h2>{label}</h2>
              {pagination?.totalItems > 0 && (
                <span>
                  {pagination.totalItems} <T>guides</T>
                </span>
              )}
            </div>
            <div className="blog-grid">
              {articles.map((article) => (
                <BlogCard key={article._id || article.slug} article={article} />
              ))}
            </div>
          </>
        )}

        {pagination && pagination.totalPages > 1 && (
          <nav aria-label="Pagination" className="blog-pagination">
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
      </main>
    </>
  )
}
