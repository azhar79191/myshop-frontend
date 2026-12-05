import { T } from '../../i18n/Language'
import { Link } from '../../routing/localizedRouter'
import { motion } from 'framer-motion'
import { FaHome, FaArrowLeft } from 'react-icons/fa'
import SEO from '../../components/common/SEO'

const NotFound = () => {
  return (
    <>
      <SEO
        noIndex
        title="Page Not Found"
        description="The page you are looking for does not exist."
      />

      <section className="harvest-site min-h-[80vh] flex items-center justify-center bg-cream">
        <div className="container-premium text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="relative mb-8">
              <h1 className="text-7xl sm:text-8xl md:text-[10rem] lg:text-[12rem] font-bold text-forest/8 select-none">
                404
              </h1>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-5xl sm:text-6xl md:text-8xl font-bold text-gold">
                  404
                </span>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-forest mb-4">
              <T>Page Not Found</T>
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-primary-500 max-w-md mx-auto mb-8 font-sans">
              <T>
                The page you are looking for might have been removed, had its name changed, or is
                temporarily unavailable.
              </T>
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/" className="btn-primary">
                <FaHome className="w-5 h-5 mr-2" />
                <T>Back to Home</T>
              </Link>
              <Link to="/products" className="btn-secondary">
                <FaArrowLeft className="w-5 h-5 mr-2" />
                <T>Browse Products</T>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}

export default NotFound
