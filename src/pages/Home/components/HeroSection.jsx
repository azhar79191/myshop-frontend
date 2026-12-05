import { siteStat } from '../../../utils/siteContent'
import { heroImageProps } from '../../../utils/responsiveImages'
import { Localized } from '../../../i18n/Language'
import { T, LocalizedInput, useLanguage } from '../../../i18n/Language'
import { memo, useState } from 'react'
import { Link, useNavigate } from '../../../routing/localizedRouter'
import { ArrowUpRight, Search, Sprout, ShieldCheck, MessageCircle } from 'lucide-react'
import { getWhatsAppLink } from '../../../utils/helpers'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
const HeroSection = memo(() => {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const { contact, homeContent, heroImage, heroImageAlt, categories } = useSiteSettings()
  const productCategories = categories?.products || []
  const popularCategories = [...new Set(['Seeds', 'Fertilizers', ...productCategories])]
    .filter((category) => productCategories.includes(category))
    .slice(0, 3)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const search = (event) => {
    event.preventDefault()
    navigate(`/products${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`)
  }
  return (
    <section className="harvest-hero">
      <div className="container-premium harvest-hero-grid">
        <div className="harvest-hero-copy">
          <p className="harvest-eyebrow">
            <span />
            <T> ROOTED IN CARE. GROWN WITH TRUST.</T>
          </p>
          <h1>
            <T>{homeContent.headline}</T>
          </h1>
          <p className="harvest-hero-description">
            <T>{homeContent.subheading}</T>
          </p>
          <form onSubmit={search} className="harvest-search" role="search">
            <Search size={20} aria-hidden="true" />
            <LocalizedInput
              name="search"
              aria-label="Search agricultural products"
              placeholder="What does your crop need?"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Localized as="button" type="submit" aria-label="Find products">
              <ArrowUpRight size={22} />
            </Localized>
          </form>
          <div className="flex flex-wrap gap-3 mt-4">
            <Link to="/products" className="harvest-button harvest-button-outline">
              <T>Explore our products </T>
              <ArrowUpRight size={19} />
            </Link>
            <a
              href={getWhatsAppLink(
                contact.whatsapp,
                'Assalamualaikum! I would like advice for my crops.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="harvest-button"
            >
              <MessageCircle size={18} />
              <T> Talk to an expert</T>
            </a>
          </div>

          <div className="harvest-popular">
            <span>
              <T>Explore:</T>
            </span>
            <T>
              {popularCategories.map((category) => (
                <Link key={category} to={`/products?category=${category}`}>
                  <T>{category}</T> <ArrowUpRight size={12} />
                </Link>
              ))}
            </T>
          </div>
        </div>
        <div className="harvest-hero-visual">
          <Localized
            as="img"
            {...heroImageProps(heroImage)}
            width="1600"
            height="1100"
            decoding="async"
            alt={
              (locale === 'ur' && settings.heroImageAltUr) ||
              heroImageAlt ||
              'Cultivated green fields stretching into the countryside'
            }
            fetchpriority="high"
          />
          <div className="harvest-image-label">
            <Sprout size={19} />
            <span>
              <T>Better care.</T>
              <br />
              <strong>
                <T>Stronger harvests.</T>
              </strong>
            </span>
          </div>
          <Link to="/services" className="harvest-field-note">
            <span className="harvest-note-icon">
              <ShieldCheck size={25} />
            </span>
            <span>
              <strong>
                <T>Support at every stage</T>
              </strong>
              <small>
                <T>From the first seed to your next harvest</T>
              </small>
            </span>
            <ArrowUpRight size={20} />
          </Link>
          <span className="harvest-image-caption">
            <T>YOUR LAND. OUR COMMITMENT.</T>
          </span>
        </div>
      </div>
      <div className="container-premium">
        <div className="harvest-proof">
          <p>
            <T>Local knowledge.</T>
            <br />
            <strong>
              <T>Lasting partnerships.</T>
            </strong>
          </p>
          <T>
            {[
              {
                value: siteStat(settings, 0),
                label: 'Years of experience',
              },
              {
                value: siteStat(settings, 1),
                label: 'Happy farmers',
              },
              {
                value: siteStat(settings, 2),
                label: 'Products to explore',
              },
            ]
              .filter((stat) => stat.value !== '')
              .map((stat) => (
                <div key={stat.label}>
                  <strong>
                    <T>{stat.value}</T>
                  </strong>
                  <span>
                    <T>{stat.label}</T>
                  </span>
                </div>
              ))}
          </T>
        </div>
      </div>
    </section>
  )
})
HeroSection.displayName = 'HeroSection'
export default HeroSection
