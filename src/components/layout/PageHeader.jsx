import { ChevronRight, Home } from 'lucide-react'
import { Localized, T } from '../../i18n/Language'
import { Link } from '../../routing/localizedRouter'
import { usePageContent, usePageImage } from '../../hooks/usePageContent'
import { responsiveImage } from '../../utils/responsiveImages'

/** Shared, compact header for public inner pages. Keep business content in callers. */
export default function PageHeader({
  path,
  imageKey,
  breadcrumb,
  eyebrow,
  heading,
  description,
  children,
}) {
  const copy = usePageContent(path)
  const image = usePageImage(imageKey)

  return (
    <section className="page-header">
      {image.src && (
        <Localized
          as="img"
          {...responsiveImage(image.src, '100vw', [640, 1280, 1920, 2400])}
          alt=""
          aria-hidden="true"
          className="page-header-image"
          decoding="async"
          fetchpriority="low"
        />
      )}
      <div className="container-premium page-header-content">
        <Localized as="nav" aria-label="Breadcrumb" className="page-header-breadcrumb">
          <Link to="/">
            <Home size={14} aria-hidden="true" />
            <T>Home</T>
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">
            <T>{breadcrumb}</T>
          </span>
        </Localized>
        {eyebrow && <div className="page-header-eyebrow">{eyebrow}</div>}
        <h1>
          <T>{heading ?? copy.heading}</T>
        </h1>
        <p className="page-header-description">
          <T>{description ?? copy.intro}</T>
        </p>
        {children && <div className="page-header-details">{children}</div>}
      </div>
    </section>
  )
}
