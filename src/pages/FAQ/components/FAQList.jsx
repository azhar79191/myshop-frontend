import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { FaQuestionCircle } from 'react-icons/fa'
import FAQItem from '../../../components/ui/FAQItem'
import { SkeletonText } from '../../../components/loaders/SkeletonLoader'
import ResourceError from '../../../components/common/ResourceError'
const FAQList = memo(({ loading, error, onRetry, filteredFAQs, clearFilters }) => {
  if (loading && filteredFAQs.length === 0) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <T>
          {Array.from({
            length: 5,
          }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-card border border-primary-700">
              <SkeletonText lines={2} />
            </div>
          ))}
        </T>
      </div>
    )
  }
  if (error && filteredFAQs.length === 0) {
    return (
      <ResourceError
        message="Could not load FAQs. Check your connection and try again."
        onRetry={onRetry}
        loading={loading}
      />
    )
  }
  if (filteredFAQs.length === 0) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <FaQuestionCircle className="w-16 h-16 text-primary-600 mx-auto mb-4" />
        <p className="text-primary-500 text-lg font-sans">
          <T>No questions found matching your search.</T>
        </p>
        <button onClick={clearFilters} className="btn-primary mt-4">
          <T>Clear Filters</T>
        </button>
      </div>
    )
  }
  return (
    <>
      {loading && (
        <p className="mx-auto mb-4 max-w-3xl text-sm text-primary-500" role="status">
          <T>Updating FAQs…</T>
        </p>
      )}
      <div className="max-w-3xl mx-auto space-y-4">
        <T>
          {filteredFAQs.map((faq) => (
            <FAQItem key={faq._id} faq={faq} />
          ))}
        </T>
      </div>
    </>
  )
})
FAQList.displayName = 'FAQList'
export default FAQList
