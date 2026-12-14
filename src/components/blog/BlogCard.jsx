import { Link } from '../../routing/localizedRouter'
import { useLanguage } from '../../i18n/Language'
import { CATEGORY_MAP, READING_TIME_LABEL } from '../../data/blogData'
import LazyImage from '../common/LazyImage'
import BlogCategoryIcon from './BlogCategoryIcon'
import { ArrowUpRight, CalendarDays, Clock3 } from 'lucide-react'
import { T } from '../../i18n/Language'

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

export default function BlogCard({ article, featured = false }) {
  const { locale } = useLanguage()
  const cat = CATEGORY_MAP[article.category]
  const dateStr = formatDate(article.publishedAt, locale)
  const title = (locale === 'ur' && article.translations?.ur?.title) || article.title
  const intro = (locale === 'ur' && article.translations?.ur?.introduction) || article.introduction

  return (
    <article className={`blog-card${featured ? ' blog-card--featured' : ''}`}>
      <Link
        to={`/blog/${article.slug}`}
        className="blog-card-image-link"
        tabIndex={-1}
        aria-hidden="true"
      >
        <LazyImage
          src={article.featuredImage}
          alt={article.featuredImageAlt || title}
          className="blog-card-image"
          imgClassName="blog-card-img"
          sizes={featured ? '(max-width: 767px) 100vw, 45vw' : '(max-width: 639px) 100vw, 33vw'}
        />
      </Link>
      <div className="blog-card-body">
        {cat && (
          <Link to={`/blog/category/${article.category}`} className="blog-card-category">
            <BlogCategoryIcon slug={article.category} size={14} />
            {locale === 'ur' ? cat.labelUr : cat.label}
          </Link>
        )}
        <h2 className="blog-card-title">
          <Link to={`/blog/${article.slug}`}>{title}</Link>
        </h2>
        {intro && <p className="blog-card-intro">{intro}</p>}
        <div className="blog-card-meta">
          {dateStr && (
            <span className="blog-card-meta-item">
              <CalendarDays size={14} aria-hidden="true" />
              <time dateTime={article.publishedAt}>{dateStr}</time>
            </span>
          )}
          {article.readingTime && (
            <span className="blog-card-meta-item">
              <Clock3 size={14} aria-hidden="true" />
              {READING_TIME_LABEL(article.readingTime, locale)}
            </span>
          )}
        </div>
        <Link to={`/blog/${article.slug}`} className="blog-card-read-link">
          <T>Read guide</T>
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
