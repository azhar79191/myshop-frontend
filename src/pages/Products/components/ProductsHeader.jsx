import { Link } from '../../../routing/localizedRouter'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { useLanguage } from '../../../i18n/Language'
import { catalogLanding } from '../../../utils/catalogSeo'
import { Search } from 'lucide-react'
import PageHeader from '../../../components/layout/PageHeader'
import { T, LocalizedInput } from '../../../i18n/Language'

export default function ProductsHeader({
  searchQuery,
  setSearchQuery,
  handleSearch,
  searchParams,
}) {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const landing = catalogLanding(searchParams || '', settings, locale)
  return (
    <PageHeader
      path="/products"
      imageKey="products"
      breadcrumb="Products"
      heading={landing?.title}
      description={landing?.description}
    >
      <form onSubmit={handleSearch} className="page-header-search">
        <div>
          <Search size={18} aria-hidden="true" />
          <LocalizedInput
            name="search"
            type="search"
            maxLength="200"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search products, brands, categories..."
            aria-label="Search products"
          />
          <button type="submit" className="harvest-button">
            <T>Search</T>
          </button>
        </div>
        <p>
          <T>Search in English, Urdu or Roman Urdu, for example wheat, گندم or gandum.</T>
        </p>
      </form>
      <nav
        aria-label={locale === 'ur' ? 'مصنوعات کی اقسام' : 'Product categories'}
        className="flex flex-wrap gap-2 mt-4"
      >
        {(settings.categories?.products || []).map((category) => (
          <Link
            key={category}
            to={'/products?' + new URLSearchParams({ category })}
            className="rounded-full border border-current/25 px-3 py-2 text-sm hover:underline"
          >
            <T>{category}</T>
          </Link>
        ))}
      </nav>
    </PageHeader>
  )
}
