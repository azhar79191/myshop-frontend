import { T, useLanguage } from '../../i18n/Language'
import { matchesFaqSearch } from '../../utils/faqSearch'
import { useState, useMemo } from 'react'
import SEO from '../../components/common/SEO'
import { useFAQs } from '../../hooks/useFAQs'
import FAQHero from './components/FAQHero'
import FAQCategories from './components/FAQCategories'
import FAQList from './components/FAQList'
import ResourceError from '../../components/common/ResourceError'
const FAQ = () => {
  const { t } = useLanguage()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  // Use preloaded data from DataContext - instant loading!
  const { faqs, categories, loading, error, refreshFAQs } = useFAQs()
  const allCategories = ['All', ...categories]
  const filteredFAQs = faqs.filter((faq) => {
    const matchesCategory = activeCategory === 'All' || faq.category === activeCategory
    const matchesSearch = matchesFaqSearch(faq, searchQuery, t)
    return matchesCategory && matchesSearch
  })

  // Create FAQ Schema for SEO
  const faqSchema = useMemo(() => {
    if (!faqs || faqs.length === 0) return null
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.slice(0, 10).map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    }
  }, [faqs])
  const clearFilters = () => {
    setSearchQuery('')
    setActiveCategory('All')
  }
  return (
    <>
      <SEO
        title="Frequently Asked Questions"
        description="Find answers to common questions about agricultural products, pesticides, fertilizers, seeds, ordering, delivery, product usage, safety guidelines at Bismillah Spray Center Minchinabad. Expert farming advice."
        keywords="agricultural FAQ Pakistan, pesticide usage questions, fertilizer application guide, seed selection help, farming questions answered, crop protection FAQ, agricultural advice Bahawalnagar, farming tips Punjab"
      />

      {/* Add FAQ Schema */}
      <T>{faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}</T>

      <FAQHero searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      <section className="section-padding bg-cream">
        <div className="container-premium">
          <FAQCategories
            categories={allCategories}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
          />
          {error && filteredFAQs.length > 0 && (
            <ResourceError
              message="Could not refresh FAQs. Showing the last answers."
              onRetry={refreshFAQs}
              loading={loading}
            />
          )}
          <FAQList
            loading={loading}
            error={error}
            onRetry={refreshFAQs}
            filteredFAQs={filteredFAQs}
            clearFilters={clearFilters}
          />
        </div>
      </section>
    </>
  )
}
export default FAQ
