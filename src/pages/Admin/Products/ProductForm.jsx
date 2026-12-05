import AdminLoading from '../../../components/admin/AdminLoading'
import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FaSave, FaTimes, FaImage, FaTrash, FaPlus, FaMinus } from 'react-icons/fa'
import { toast } from '../../../i18n/localizedToast'
import SEO from '../../../components/common/SEO'
import Spinner from '../../../components/loaders/Spinner'
import { getProductById, createProduct, updateProduct } from '../../../services/productService'
import { useDataActions, useCatalogData } from '../../../contexts/DataContext'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import AdminSelect from '../../../components/admin/AdminSelect'
const ProductForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const { invalidateAndRefresh } = useDataActions()
  const { brandList } = useCatalogData()
  const siteSettings = useSiteSettings()
  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const [imageChanged, setImageChanged] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    brand: '',
    image: '',
    sizes: [
      {
        size: '',
        price: '',
      },
    ],
    crops: '',
    searchAliases: '',
    activeIngredient: '',
    formulation: '',
    targetProblems: '',
    labelUrl: '',
    urName: '',
    urDescription: '',
    urUsage: '',
    usage: '',
    stockStatus: 'In Stock',
    featured: false,
  })
  const categories = siteSettings.categories.products
  const stockStatuses = ['In Stock', 'Low Stock', 'Out of Stock']
  const fetchProduct = useCallback(async () => {
    setLoading(true)
    try {
      const response = await getProductById(id)
      const product = response.data
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        brand: product.brand || '',
        image: '',
        sizes:
          product.sizes?.length > 0
            ? product.sizes
            : [
                {
                  size: '',
                  price: '',
                },
              ],
        crops: (product.crops || []).join(', '),
        searchAliases: (product.searchAliases || []).join(', '),
        activeIngredient: product.activeIngredient || '',
        formulation: product.formulation || '',
        targetProblems: (product.targetProblems || []).join(', '),
        labelUrl: product.labelUrl || '',
        urName: product.translations?.ur?.name || '',
        urDescription: product.translations?.ur?.description || '',
        urUsage: product.translations?.ur?.usage || '',
        usage: product.usage || '',
        stockStatus: product.stockStatus || 'In Stock',
        featured: product.featured ?? false,
      })
      if (product.image) setImagePreview(product.image)
    } catch {
      toast.error('Failed to load product')
      navigate('/admin/products')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])
  useEffect(() => {
    if (isEdit) fetchProduct()
  }, [fetchProduct, isEdit])
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }
  const handleSizeChange = (index, field, value) => {
    const newSizes = [...formData.sizes]
    newSizes[index][field] = value
    setFormData((prev) => ({
      ...prev,
      sizes: newSizes,
    }))
  }
  const addSize = () => {
    setFormData((prev) => ({
      ...prev,
      sizes: [
        ...prev.sizes,
        {
          size: '',
          price: '',
        },
      ],
    }))
  }
  const removeSize = (index) => {
    if (formData.sizes.length > 1) {
      setFormData((prev) => ({
        ...prev,
        sizes: prev.sizes.filter((_, i) => i !== index),
      }))
    }
  }
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Please upload a valid image (JPEG, PNG, or WEBP)')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB')
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result
      setFormData((prev) => ({
        ...prev,
        image: base64,
      }))
      setImagePreview(base64)
      setImageChanged(true)
    }
    reader.onerror = () => toast.error('Failed to read image file')
    reader.readAsDataURL(file)
  }
  const removeImage = () => {
    setFormData((prev) => ({
      ...prev,
      image: '',
    }))
    setImagePreview('')
    setImageChanged(true)
  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const validSizes = formData.sizes.filter(
        (s) =>
          s.size.trim() &&
          s.price !== '' &&
          Number.isFinite(Number(s.price)) &&
          Number(s.price) >= 0,
      )
      if (validSizes.length !== formData.sizes.length) {
        toast.error(
          'Complete every size with a name and a price of zero or more, or remove the unused row.',
        )
        setLoading(false)
        return
      }
      if (validSizes.length === 0) {
        toast.error('Please add at least one size with price')
        setLoading(false)
        return
      }

      // Only include image if it was changed (avoids sending huge base64 on every text edit)
      const payload = {
        ...formData,
        sizes: validSizes.map((s) => ({
          size: s.size,
          price: parseFloat(s.price),
          stockStatus: s.stockStatus || formData.stockStatus,
        })),
        crops: formData.crops
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        searchAliases: [
          ...new Set(
            formData.searchAliases
              .split(/[,،]/)
              .map((s) => s.trim())
              .filter(Boolean),
          ),
        ],
        targetProblems: formData.targetProblems
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        translations: {
          ur: {
            name: formData.urName,
            description: formData.urDescription,
            usage: formData.urUsage,
          },
        },
      }
      if (isEdit && !imageChanged) {
        delete payload.image
      }
      if (isEdit) {
        await updateProduct(id, payload)
        toast.success('Product updated successfully')
      } else {
        await createProduct(payload)
        toast.success('Product created successfully')
      }
      await invalidateAndRefresh([
        'products',
        'featuredProducts',
        'categories',
        'brands',
        'brandList',
      ])
      navigate('/admin/products')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }
  if (loading && isEdit) {
    return <AdminLoading />
  }
  return (
    <>
      <SEO
        title={
          isEdit ? `Edit Product${formData.name ? ` - ${formData.name}` : ''}` : 'Add New Product'
        }
        description={
          isEdit
            ? `Edit product details${formData.name ? ` for ${formData.name}` : ''} in the admin panel.`
            : 'Add a new product to the Bismillah Spray Center catalog.'
        }
        ogType="website"
        ogImage={imagePreview || undefined}
      />

      <div className="max-w-4xl">
        <header className="mb-6">
          <h1 className="text-3xl font-display font-bold text-primary mb-2">
            <T>{isEdit ? 'Edit Product' : 'Add New Product'}</T>
          </h1>
          <p className="text-primary-300">
            <T>
              {isEdit
                ? 'Update product information'
                : 'Fill in the details to create a new product'}
            </T>
          </p>
        </header>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-card space-y-6">
          {/* Basic Info */}
          <section>
            <h2 className="text-xl font-semibold text-primary mb-4">
              <T>Basic Information</T>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="name" className="block text-sm font-medium text-primary mb-2">
                  <T>Product Name *</T>
                </label>
                <Localized
                  as="input"
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                  placeholder="e.g., Confidor 200 SL"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-primary mb-2">
                  <T>Category *</T>
                </label>
                <AdminSelect
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: value,
                    }))
                  }
                  className="w-full"
                  placeholder="Select Category"
                  options={[
                    {
                      value: '',
                      label: 'Select Category',
                    },
                    ...categories.map((cat) => ({
                      value: cat,
                      label: cat,
                    })),
                  ]}
                />
              </div>

              <div>
                <label htmlFor="brand" className="block text-sm font-medium text-primary mb-2">
                  <T>Brand *</T>
                </label>
                <AdminSelect
                  id="brand"
                  name="brand"
                  value={formData.brand}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      brand: value,
                    }))
                  }
                  className="w-full"
                  placeholder="Select Brand"
                  options={[
                    {
                      value: '',
                      label: 'Select Brand',
                    },
                    ...brandList
                      .filter((brand) => brand.isActive)
                      .map((brand) => ({
                        value: brand.name,
                        label: brand.name,
                      })),
                  ]}
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-primary mb-2"
                >
                  <T>Description *</T>
                </label>
                <Localized
                  as="textarea"
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows="4"
                  className="w-full px-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                  placeholder="Detailed product description..."
                />
              </div>
            </div>
          </section>

          {/* Sizes & Prices */}
          <section>
            <h2 className="text-xl font-semibold text-primary mb-4">
              <T>Sizes & Prices</T>
            </h2>
            <div className="space-y-3">
              {formData.sizes.map((size, index) => (
                <div key={index} className="flex flex-wrap gap-3 items-center">
                  <Localized
                    as="input"
                    type="text"
                    value={size.size}
                    onChange={(e) => handleSizeChange(index, 'size', e.target.value)}
                    placeholder="e.g., 100ml, 1kg"
                    required
                    className="flex-1 px-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                  />
                  <Localized
                    as="input"
                    type="number"
                    value={size.price}
                    onChange={(e) => handleSizeChange(index, 'price', e.target.value)}
                    placeholder="Price (PKR)"
                    required
                    min="0"
                    step="0.01"
                    className="flex-1 px-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                  />
                  <Localized
                    as="select"
                    aria-label={`Availability for pack ${index + 1}`}
                    value={size.stockStatus || formData.stockStatus}
                    onChange={(e) => handleSizeChange(index, 'stockStatus', e.target.value)}
                    className="rounded-lg border p-2"
                  >
                    {stockStatuses.map((status) => (
                      <option key={status} value={status}>
                        <T>{status}</T>
                      </option>
                    ))}
                  </Localized>
                  <button
                    type="button"
                    onClick={() => removeSize(index)}
                    disabled={formData.sizes.length === 1}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FaMinus className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addSize}
                className="flex items-center gap-2 text-gold transition-colors"
              >
                <FaPlus className="w-4 h-4" />
                <T> Add Size</T>
              </button>
            </div>
          </section>

          {/* Additional Details */}
          <section>
            <h2 className="text-xl font-semibold text-primary mb-4">
              <T>Additional Details</T>
            </h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="usage" className="block text-sm font-medium text-primary mb-2">
                  <T>Usage Instructions</T>
                </label>
                <Localized
                  as="textarea"
                  id="usage"
                  name="usage"
                  value={formData.usage}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                  placeholder="How to use this product..."
                />
              </div>
              <div>
                <label
                  htmlFor="stockStatus"
                  className="block text-sm font-medium text-primary mb-2"
                >
                  <T>Default pack availability *</T>
                </label>
                <AdminSelect
                  id="stockStatus"
                  name="stockStatus"
                  value={formData.stockStatus}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      stockStatus: value,
                    }))
                  }
                  className="w-full"
                  options={stockStatuses.map((status) => ({
                    value: status,
                    label: status,
                  }))}
                />
              </div>
            </div>
          </section>

          <section className="workflow-form">
            <h2>
              <T>Crop and manufacturer information</T>
            </h2>
            <p>
              <T>
                Enter verified manufacturer details. Separate crops and target problems with commas.
              </T>
            </p>
            {[
              ['crops', 'Supported crops'],
              ['activeIngredient', 'Active ingredient'],
              ['formulation', 'Formulation'],
              ['targetProblems', 'Target problems'],
              ['labelUrl', 'Manufacturer label URL'],
              ['urName', 'Product name in Urdu'],
              ['urDescription', 'Description in Urdu'],
              ['urUsage', 'Usage in Urdu'],
            ].map(([key, label]) => (
              <label key={key}>
                <T>{label}</T>
                <textarea
                  placeholder={
                    {
                      crops: 'e.g., Wheat, rice, cotton',
                      activeIngredient: 'e.g., Manufacturer-listed ingredient and concentration',
                      formulation: 'e.g., 50% WP',
                      targetProblems: 'e.g., Aphids, weeds',
                      labelUrl: 'https://manufacturer.com/product-label.pdf',
                      urName: 'مصنوعات کا نام درج کریں',
                      urDescription: 'مصنوعات کی تفصیل درج کریں',
                      urUsage: 'استعمال کی ہدایات درج کریں',
                    }[key]
                  }
                  name={key}
                  dir={key.startsWith('ur') ? 'rtl' : undefined}
                  value={formData[key]}
                  onChange={handleChange}
                  rows={key.includes('Description') || key.includes('Usage') ? 3 : 1}
                  maxLength={key === 'urUsage' ? 4000 : 3000}
                />
              </label>
            ))}
          </section>
          <section className="workflow-form">
            <label>
              <T>Search aliases</T>
              <textarea
                placeholder="e.g., alternate name, local name, spelling variant"
                name="searchAliases"
                dir="auto"
                rows="2"
                maxLength="3000"
                value={formData.searchAliases}
                onChange={handleChange}
              />
            </label>
            <p>
              <T>Separate common English, Urdu and Roman Urdu names with commas.</T>
            </p>
          </section>
          {/* Product Image */}
          <section>
            <h2 className="text-xl font-semibold text-primary mb-4">
              <T>Product Image </T>
              <T>{!isEdit && '*'}</T>
            </h2>
            <p className="mb-4 text-sm text-primary-300">
              <T>
                For sharp photos, use an original image at least 1200 pixels on its longest side.
              </T>
            </p>
            {imagePreview ? (
              <div className="relative inline-block">
                <Localized
                  as="img"
                  src={imagePreview}
                  alt="Product preview"
                  className="w-full max-w-sm h-64 object-contain rounded-lg border-2 border-primary-100"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <FaTrash className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="block cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  required={!isEdit}
                />
                <div className="border-2 border-dashed border-primary-100 rounded-lg p-8 text-center hover:border-gold transition-colors">
                  <FaImage className="w-12 h-12 text-primary-300 mx-auto mb-3" />
                  <p className="text-primary-300 mb-1">
                    <T>Click to upload image</T>
                  </p>
                  <p className="text-primary-300 text-sm">
                    <T>PNG, JPG, WEBP up to 5MB</T>
                  </p>
                </div>
              </label>
            )}
          </section>

          {/* Display Options */}
          <section>
            <h2 className="text-xl font-semibold text-primary mb-4">
              <T>Display Options</T>
            </h2>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="featured"
                checked={formData.featured}
                onChange={handleChange}
                className="w-5 h-5 text-gold rounded focus:ring-2 focus:ring-gold"
              />
              <span className="text-primary">
                <T>Featured Product (Show on homepage)</T>
              </span>
            </label>
          </section>

          {/* Actions */}
          <div className="flex items-center gap-4 pt-4 border-t border-primary-100">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <FaSave className="w-4 h-4" />
                  {isEdit ? 'Update Product' : 'Create Product'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="btn-secondary flex items-center gap-2"
            >
              <FaTimes className="w-4 h-4" />
              <T> Cancel</T>
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
export default ProductForm
