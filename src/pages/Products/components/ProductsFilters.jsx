import { memo } from 'react'
import { Localized, T } from '../../../i18n/Language'
import Modal from '../../../components/ui/Modal'

const FilterControls = ({
  categories,
  brands,
  crops,
  filters,
  handleCategoryChange,
  handleBrandChange,
  handleCropChange,
  clearSearch,
}) => {
  const count = [filters.crop, filters.category, filters.brand].filter(Boolean).length
  return (
    <div className="catalog-filter-controls">
      <div className="catalog-filter-heading">
        <h3>
          <T>Filters</T> <span>({count})</span>
        </h3>
        <button type="button" onClick={clearSearch}>
          <T>Clear All</T>
        </button>
      </div>
      <label className="catalog-crop">
        <T>Crop</T>
        <select
          name="crop"
          value={filters.crop || ''}
          onChange={(event) => handleCropChange(event.target.value)}
        >
          <option value="">
            <T>All crops</T>
          </option>
          {crops.map((crop) => (
            <option key={crop} value={crop}>
              <T>{crop}</T>
            </option>
          ))}
        </select>
      </label>
      {[
        [categories, 'Categories', filters.category, handleCategoryChange],
        [brands, 'Brands', filters.brand, handleBrandChange],
      ].map(([options, title, selected, change]) => (
        <fieldset key={title}>
          <legend>
            <T>{title}</T>
          </legend>
          {options.map((option) => (
            <button
              type="button"
              key={option}
              aria-pressed={selected === option}
              onClick={() => change(option)}
            >
              <T>{option}</T>
              <span aria-hidden="true">{selected === option ? '✓' : '+'}</span>
            </button>
          ))}
        </fieldset>
      ))}
    </div>
  )
}
const ProductsFilters = memo((props) => (
  <>
    <aside className="catalog-sidebar hidden lg:block">
      <div className="catalog-filter-panel">
        <div className="catalog-filter-scroll">
          <FilterControls {...props} />
        </div>
      </div>
    </aside>
    <Modal
      open={props.showFilters}
      onClose={props.closeFilters}
      title="Filters"
      mobileOnly
      className="catalog-filter-modal"
    >
      <FilterControls {...props} />
      <Localized
        as="button"
        type="button"
        className="harvest-button catalog-filter-done"
        onClick={props.closeFilters}
      >
        <T>View products</T>
      </Localized>
    </Modal>
  </>
))
ProductsFilters.displayName = 'ProductsFilters'
export default ProductsFilters
