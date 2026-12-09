import { useLocation } from 'react-router-dom'
import { Link } from '../../routing/localizedRouter'
import { useLanguage } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { pageGuidance, guidanceLinks } from '../../utils/pageGuidance'
import { unlocalizedPath } from '../../utils/localePaths'
import { contentText } from '../../utils/siteContent'
import { ArrowUpRight } from 'lucide-react'

export default function PageGuidance() {
  const { pathname } = useLocation()
  const path = unlocalizedPath(pathname)
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const blocks = pageGuidance(settings, path, locale)
  if (!blocks.length) return null
  return (
    <section className="page-guidance">
      {blocks.map((row) => (
        <section key={row.heading}>
          <h2>{row.heading}</h2>
          <p>{row.body}</p>
        </section>
      ))}
      <nav aria-label={locale === 'ur' ? 'متعلقہ صفحات' : 'Related pages'}>
        {guidanceLinks
          .filter(([url]) => url !== path)
          .map(([url, label]) => (
            <Link key={url} to={url} className="page-guidance-link">
              <span>{contentText(label, locale, settings)}</span>
              <ArrowUpRight className="page-guidance-link-icon" size={17} aria-hidden="true" />
            </Link>
          ))}
      </nav>
    </section>
  )
}
