import { T } from '../../../i18n/Language'
import { memo } from 'react'
const FAQCategories = memo(({ categories, activeCategory, setActiveCategory }) => {
  return (
    <div className="flex flex-wrap justify-center gap-3 mb-12">
      <T>
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 border font-sans ${activeCategory === category ? 'bg-gold text-forest border-gold shadow-gold scale-105' : 'bg-white text-forest border-primary-700 hover:border-gold hover:text-gold shadow-card hover:shadow-card-hover'}`}
            aria-pressed={activeCategory === category}
          >
            <T>{category}</T>
          </button>
        ))}
      </T>
    </div>
  )
})
FAQCategories.displayName = 'FAQCategories'
export default FAQCategories
