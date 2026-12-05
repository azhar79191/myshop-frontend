import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { memo } from 'react'
import { Link, useSearchParams } from '../../../routing/localizedRouter'
import { updateProductParams } from '../../../utils/productFilters'

const PageLink = ({ page, disabled, onChange, children, className, ...props }) => {
  const [params] = useSearchParams()
  const classes = `inline-flex min-h-11 min-w-11 items-center justify-center ${className}`
  if (disabled)
    return (
      <button type="button" disabled className={classes} {...props}>
        {children}
      </button>
    )
  return (
    <Link
      to={{ search: `?${updateProductParams(params, { page })}` }}
      className={classes}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return
        event.preventDefault()
        onChange(page)
      }}
      {...props}
    >
      {children}
    </Link>
  )
}
const getPageItems = (current, total) => {
  const delta = 1
  const range = []
  const left = Math.max(2, current - delta)
  const right = Math.min(total - 1, current + delta)
  range.push(1)
  if (left > 2) range.push('left-ellipsis')
  for (let i = left; i <= right; i += 1) range.push(i)
  if (right < total - 1) range.push('right-ellipsis')
  if (total > 1) range.push(total)
  return range
}
const Pagination = memo(({ pagination, handlePageChange }) => {
  if (pagination.totalPages <= 1) return null
  const pageItems = getPageItems(pagination.currentPage, pagination.totalPages)
  return (
    <Localized
      as="nav"
      className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mt-10 sm:mt-12"
      aria-label="Pagination"
    >
      <Localized
        as={PageLink}
        page={pagination.currentPage - 1}
        onChange={handlePageChange}
        disabled={!pagination.hasPrevPage}
        className="px-3 sm:px-4 py-2 text-sm sm:text-base bg-white rounded-xl shadow-card text-forest border border-primary-700 disabled:opacity-50 disabled:cursor-not-allowed hover:border-gold/40 hover:text-gold transition-colors font-sans"
        aria-label="Previous page"
      >
        <T>Prev</T>
      </Localized>

      <T>
        {pageItems.map((item) =>
          typeof item === 'string' ? (
            <span
              key={item}
              className="w-8 sm:w-10 h-10 flex items-center justify-center text-primary-300 select-none font-sans"
              aria-hidden="true"
            >
              <T>…</T>
            </span>
          ) : (
            <Localized
              as={PageLink}
              page={item}
              key={item}
              onChange={handlePageChange}
              className={`w-9 h-9 sm:w-10 sm:h-10 text-sm sm:text-base rounded-xl font-semibold transition-colors border font-sans ${item === pagination.currentPage ? 'bg-gold text-forest border-gold shadow-gold' : 'bg-white text-primary-300 border-primary-700 hover:border-gold/40 hover:text-gold'}`}
              aria-label={`Page ${item}`}
              aria-current={item === pagination.currentPage ? 'page' : undefined}
            >
              <T>{item}</T>
            </Localized>
          ),
        )}
      </T>

      <Localized
        as={PageLink}
        page={pagination.currentPage + 1}
        onChange={handlePageChange}
        disabled={!pagination.hasNextPage}
        className="px-3 sm:px-4 py-2 text-sm sm:text-base bg-white rounded-xl shadow-card text-forest border border-primary-700 disabled:opacity-50 disabled:cursor-not-allowed hover:border-gold/40 hover:text-gold transition-colors font-sans"
        aria-label="Next page"
      >
        <T>Next</T>
      </Localized>
    </Localized>
  )
})
Pagination.displayName = 'Pagination'
export default Pagination
