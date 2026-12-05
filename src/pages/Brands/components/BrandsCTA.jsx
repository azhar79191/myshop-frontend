import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { Link } from '../../../routing/localizedRouter'
import { FaArrowRight } from 'react-icons/fa'
const BrandsCTA = memo(() => {
  return (
    <section className="section-padding bg-gradient-gold">
      <div className="container-premium text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-forest mb-6">
          <T>Find the Right Product for Your Crop</T>
        </h2>
        <p className="text-forest/70 text-lg max-w-2xl mx-auto mb-8 font-sans">
          <T>
            {
              "\n          From pesticides to premium seed — browse the full range from every brand we carry, or tell us your crop and we'll point you to the right solution.\n        "
            }
          </T>
        </p>
        <Link to="/products" className="btn-dark text-lg">
          <T>View All Products</T>
          <FaArrowRight className="ml-2 w-5 h-5" />
        </Link>
      </div>
    </section>
  )
})
BrandsCTA.displayName = 'BrandsCTA'
export default BrandsCTA
