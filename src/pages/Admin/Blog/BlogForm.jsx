import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Localized, T } from '../../../i18n/Language'
import AdminLoading from '../../../components/admin/AdminLoading'
import AdminSelect from '../../../components/admin/AdminSelect'
import RichTextEditor from '../../../components/admin/RichTextEditor'
import Spinner from '../../../components/loaders/Spinner'
import SEO from '../../../components/common/SEO'
import { blogApi } from '../../../api/blogApi'
import { BLOG_CATEGORIES } from '../../../data/blogData'
import { toast } from '../../../i18n/localizedToast'
import { FaSave, FaTimes, FaPlus, FaTrash, FaEye, FaImage, FaUpload } from 'react-icons/fa'

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: '',
  status: 'draft',
  featuredImage: '',
  featuredImageAlt: '',
  introduction: '',
  content: '',
  metaTitle: '',
  metaDescription: '',
  keywords: [],
  author: 'Bismillah Spray Center',
  reviewer: '',
  featured: false,
  relatedSlugs: [],
  faqs: [],
  translations: { ur: { title: '', metaTitle: '', metaDescription: '', introduction: '', content: '', faqs: [] } },
}

const slugify = (text) =>
  text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 220)

const Field = ({ label, required, hint, children }) => (
  <div>
    <label className="block text-sm font-medium text-primary mb-1.5">
      {label}{required && ' *'}
    </label>
    {children}
    {hint && <p className="text-xs text-primary-300 mt-1">{hint}</p>}
  </div>
)

const inputCls = 'w-full px-3 py-2 border border-primary-100 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent text-sm'

export default function BlogForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [loading, setLoading] = useState(false)
  const [savingAction, setSavingAction] = useState(null)
  const saving = Boolean(savingAction)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [keywordInput, setKeywordInput] = useState('')
  const [relatedInput, setRelatedInput] = useState('')
  const [activeTab, setActiveTab] = useState('content')
  const imageInputRef = useRef(null)

  useEffect(() => {
    if (!imagePreview) return
    return () => URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const fetchArticle = useCallback(async () => {
    setLoading(true)
    try {
      const res = await blogApi.adminGet(id)
      const a = res.data.data
      setForm({
        title: a.title || '',
        slug: a.slug || '',
        category: a.category || '',
        status: a.status || 'draft',
        featuredImage: a.featuredImage || '',
        featuredImageAlt: a.featuredImageAlt || '',
        introduction: a.introduction || '',
        content: a.content || '',
        metaTitle: a.metaTitle || '',
        metaDescription: a.metaDescription || '',
        keywords: a.keywords || [],
        author: a.author || 'Bismillah Spray Center',
        reviewer: a.reviewer || '',
        featured: a.featured || false,
        relatedSlugs: a.relatedSlugs || [],
        faqs: a.faqs || [],
        translations: {
          ur: {
            title: a.translations?.ur?.title || '',
            metaTitle: a.translations?.ur?.metaTitle || '',
            metaDescription: a.translations?.ur?.metaDescription || '',
            introduction: a.translations?.ur?.introduction || '',
            content: a.translations?.ur?.content || '',
            faqs: a.translations?.ur?.faqs || [],
          },
        },
      })
    } catch {
      toast.error('Failed to load article')
      navigate('/admin/blog')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { if (isEdit) fetchArticle() }, [fetchArticle, isEdit])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const setUr = (key, value) =>
    setForm((prev) => ({ ...prev, translations: { ...prev.translations, ur: { ...prev.translations.ur, [key]: value } } }))

  const handleTitleChange = (e) => {
    const val = e.target.value
    set('title', val)
    if (!isEdit) set('slug', slugify(val))
  }

  // Featured image upload via Cloudinary
  const handleFeaturedImageUpload = async (file) => {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Use JPEG, PNG or WebP only')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }
    setImagePreview(URL.createObjectURL(file))
    setUploadingImage(true)
    try {
      const res = await blogApi.uploadImage(file)
      const url = res.data?.data?.url
      if (!url) throw new Error('Image upload did not return a URL')
      set('featuredImage', url)
      setImagePreview('')
      toast.success('Image uploaded')
    } catch {
      setImagePreview('')
      toast.error('Image upload failed')
    } finally {
      setUploadingImage(false)
    }
  }

  const addKeyword = () => {
    const kw = keywordInput.trim()
    if (kw && !form.keywords.includes(kw) && form.keywords.length < 20) {
      set('keywords', [...form.keywords, kw])
      setKeywordInput('')
    }
  }

  const addRelated = () => {
    const s = relatedInput.trim()
    if (s && !form.relatedSlugs.includes(s) && form.relatedSlugs.length < 6) {
      set('relatedSlugs', [...form.relatedSlugs, s])
      setRelatedInput('')
    }
  }

  const addFaq = () => set('faqs', [...form.faqs, { question: '', answer: '' }])
  const updateFaq = (i, field, val) => set('faqs', form.faqs.map((f, idx) => (idx === i ? { ...f, [field]: val } : f)))
  const removeFaq = (i) => set('faqs', form.faqs.filter((_, idx) => idx !== i))
  const featuredImagePreview = imagePreview || form.featuredImage

  const handleSubmit = async (e, saveStatus) => {
    e.preventDefault()
    if (savingAction) return
    if (!form.title.trim() || !form.slug.trim() || !form.category) {
      toast.error('Title, slug and category are required')
      return
    }
    setSavingAction(saveStatus || form.status || 'draft')
    try {
      const payload = { ...form }
      if (saveStatus) payload.status = saveStatus
      if (isEdit) {
        await blogApi.update(id, payload)
        toast.success('Article updated')
      } else {
        await blogApi.create(payload)
        toast.success('Article created')
      }
      navigate('/admin/blog')
    } catch (err) {
      toast.error(err.message || 'Failed to save article')
    } finally {
      setSavingAction(null)
    }
  }

  if (loading) return <AdminLoading />

  const tabs = [
    { id: 'content', label: 'Content' },
    { id: 'seo', label: 'SEO' },
    { id: 'faqs', label: 'FAQs' },
    { id: 'urdu', label: 'اردو' },
    { id: 'settings', label: 'Settings' },
  ]

  return (
    <>
      <SEO title={isEdit ? 'Edit Article' : 'New Article'} noIndex />
      <div className="max-w-4xl">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-primary">
              <T>{isEdit ? 'Edit Article' : 'New Blog Article'}</T>
            </h1>
            {isEdit && form.status === 'published' && (
              <a href={`/blog/${form.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm text-gold flex items-center gap-1 mt-1">
                <FaEye className="w-3 h-3" /> View live article
              </a>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            <button type="button" disabled={saving} onClick={() => navigate('/admin/blog')} className="btn-secondary text-sm disabled:opacity-50">
              <FaTimes className="w-3.5 h-3.5 mr-1.5" /><T>Cancel</T>
            </button>
            <button type="button" disabled={saving} onClick={(e) => handleSubmit(e, 'draft')} className="btn-secondary text-sm disabled:opacity-50">
              {savingAction === 'draft' ? <span className="inline-flex items-center gap-1.5"><Spinner size="sm" color="gold" /><T>Save Draft</T></span> : <><FaSave className="w-3.5 h-3.5 mr-1.5" /><T>Save Draft</T></>}
            </button>
            <button type="button" disabled={saving} onClick={(e) => handleSubmit(e, 'published')} className="btn-primary text-sm disabled:opacity-50">
              {savingAction === 'published' ? <span className="inline-flex items-center gap-1.5"><Spinner size="sm" color="primary" /><T>Publish</T></span> : <><FaSave className="w-3.5 h-3.5 mr-1.5" /><T>Publish</T></>}
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-primary-100 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${activeTab === tab.id ? 'border-gold text-primary' : 'border-transparent text-primary-300 hover:text-primary'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => handleSubmit(e, null)}>

          {/* ── Content Tab ── */}
          {activeTab === 'content' && (
            <div className="bg-white rounded-xl p-6 shadow-card space-y-5">
              <Field label="Title" required>
                <Localized as="input" type="text" value={form.title} onChange={handleTitleChange} maxLength={200} required className={inputCls} placeholder="e.g., Complete Wheat Farming Guide in Pakistan" />
              </Field>

              <Field label="URL Slug" required hint="Lowercase letters, numbers and hyphens only">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-primary-300 whitespace-nowrap">/blog/</span>
                  <Localized as="input" type="text" value={form.slug} onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} maxLength={220} required className={inputCls} placeholder="wheat-farming-guide-pakistan" />
                </div>
              </Field>

              <Field label="Introduction" hint="1–3 sentence summary shown in article cards and as the article lead paragraph">
                <Localized as="textarea" value={form.introduction} onChange={(e) => set('introduction', e.target.value)} maxLength={1000} rows={3} className={inputCls} placeholder="Brief introduction to the article..." />
              </Field>

              <Field label="Article Content" hint="Use the toolbar to format headings, lists, links and images. No HTML knowledge needed.">
                <RichTextEditor
                  value={form.content}
                  onChange={(html) => set('content', html)}
                  placeholder="Start writing your article here..."
                />
              </Field>

              {/* Featured Image Upload */}
              <Field label="Featured Image" hint="Upload a JPEG, PNG or WebP image, max 5MB">
                {featuredImagePreview ? (
                  <div className="space-y-2">
                    <div className="relative inline-block">
                      <img src={featuredImagePreview} alt={form.featuredImageAlt || 'Featured'} className="w-full max-w-md h-48 object-cover rounded-lg border border-primary-100" />
                      {uploadingImage && (
                        <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-lg bg-black/50 text-white" role="status">
                          <Spinner size="sm" />
                          <T>Uploading image...</T>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => { set('featuredImage', ''); setImagePreview('') }}
                        disabled={uploadingImage}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600"
                      >
                        <FaTrash className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-xs text-primary-300 break-all">{form.featuredImage}</p>
                  </div>
                ) : (
                  <label className="block cursor-pointer">
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => { handleFeaturedImageUpload(e.target.files?.[0]); e.target.value = '' }}
                    />
                    <div className="border-2 border-dashed border-primary-100 rounded-lg p-8 text-center hover:border-gold transition-colors">
                      {uploadingImage ? (
                        <div className="flex flex-col items-center gap-2">
                          <Spinner size="md" />
                          <p className="text-sm text-primary-300">Uploading image...</p>
                        </div>
                      ) : (
                        <>
                          <FaImage className="w-10 h-10 text-primary-300 mx-auto mb-3" />
                          <p className="text-primary-300 font-medium mb-1">Click to upload featured image</p>
                          <p className="text-primary-300 text-sm">JPEG, PNG, WebP — max 5MB</p>
                          <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm">
                            <FaUpload className="w-3 h-3" /> Upload image
                          </div>
                        </>
                      )}
                    </div>
                  </label>
                )}
              </Field>

              <Field label="Featured Image Alt Text" hint="Describe the image for accessibility and SEO">
                <Localized as="input" type="text" value={form.featuredImageAlt} onChange={(e) => set('featuredImageAlt', e.target.value)} maxLength={200} className={inputCls} placeholder="Wheat field in Punjab, Pakistan" />
              </Field>
            </div>
          )}

          {/* ── SEO Tab ── */}
          {activeTab === 'seo' && (
            <div className="bg-white rounded-xl p-6 shadow-card space-y-5">
              <Field label="SEO Title" hint="Recommended: 50–60 characters. Include primary keyword.">
                <Localized as="input" type="text" value={form.metaTitle} onChange={(e) => set('metaTitle', e.target.value)} maxLength={200} className={inputCls} placeholder="Complete Wheat Farming Guide in Pakistan | Bismillah Spray Center" />
                <p className={`text-xs mt-1 ${form.metaTitle.length > 60 ? 'text-amber-500' : 'text-primary-300'}`}>{form.metaTitle.length} / 60 characters</p>
              </Field>
              <Field label="Meta Description" hint="Recommended: 120–160 characters. Include primary keyword naturally.">
                <Localized as="textarea" value={form.metaDescription} onChange={(e) => set('metaDescription', e.target.value)} maxLength={320} rows={3} className={inputCls} placeholder="Step-by-step wheat farming guide for Pakistan..." />
                <p className={`text-xs mt-1 ${form.metaDescription.length > 160 ? 'text-amber-500' : 'text-primary-300'}`}>{form.metaDescription.length} / 160 characters</p>
              </Field>
              <Field label="Keywords" hint="Add up to 20 keywords. Press Enter or click Add.">
                <div className="flex gap-2 mb-2">
                  <Localized as="input" type="text" value={keywordInput} onChange={(e) => setKeywordInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addKeyword() } }} maxLength={100} className={inputCls} placeholder="wheat farming Pakistan" />
                  <button type="button" onClick={addKeyword} className="btn-secondary text-sm px-3 whitespace-nowrap">Add</button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.keywords.map((kw) => (
                    <span key={kw} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gold/10 text-primary rounded-full text-xs">
                      {kw}
                      <button type="button" onClick={() => set('keywords', form.keywords.filter((k) => k !== kw))} className="hover:text-red-500">×</button>
                    </span>
                  ))}
                </div>
              </Field>
              <Field label="Author">
                <Localized as="input" type="text" value={form.author} onChange={(e) => set('author', e.target.value)} maxLength={100} className={inputCls} placeholder="Bismillah Spray Center" />
              </Field>
              <Field label="Agricultural Expert Reviewer (optional)">
                <Localized as="input" type="text" value={form.reviewer} onChange={(e) => set('reviewer', e.target.value)} maxLength={100} className={inputCls} placeholder="e.g., Muhammad Ali, Agricultural Consultant" />
              </Field>
              <Field label="Related Article Slugs" hint="Add up to 6 slugs of related articles">
                <div className="flex gap-2 mb-2">
                  <Localized as="input" type="text" value={relatedInput} onChange={(e) => setRelatedInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addRelated() } }} maxLength={220} className={inputCls} placeholder="best-fertilizer-for-wheat-crop-pakistan" />
                  <button type="button" onClick={addRelated} className="btn-secondary text-sm px-3 whitespace-nowrap">Add</button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.relatedSlugs.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary/10 text-primary rounded-full text-xs">
                      {s}
                      <button type="button" onClick={() => set('relatedSlugs', form.relatedSlugs.filter((r) => r !== s))} className="hover:text-red-500">×</button>
                    </span>
                  ))}
                </div>
              </Field>
            </div>
          )}

          {/* ── FAQs Tab ── */}
          {activeTab === 'faqs' && (
            <div className="bg-white rounded-xl p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-primary-300">Add up to 20 FAQs. These appear at the bottom of the article and generate FAQ structured data for Google.</p>
                <button type="button" onClick={addFaq} className="btn-secondary text-sm">
                  <FaPlus className="w-3.5 h-3.5 mr-1.5" />Add FAQ
                </button>
              </div>
              {form.faqs.length === 0 && (
                <p className="text-center text-primary-300 py-8 text-sm">No FAQs yet. Click &quot;Add FAQ&quot; to add one.</p>
              )}
              {form.faqs.map((faq, i) => (
                <div key={i} className="border border-primary-100 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-primary-300">FAQ {i + 1}</span>
                    <button type="button" onClick={() => removeFaq(i)} className="text-red-400 hover:text-red-600">
                      <FaTrash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <Localized as="input" type="text" value={faq.question} onChange={(e) => updateFaq(i, 'question', e.target.value)} maxLength={300} className={inputCls} placeholder="Question (end with ?)" />
                  <Localized as="textarea" value={faq.answer} onChange={(e) => updateFaq(i, 'answer', e.target.value)} maxLength={2000} rows={3} className={inputCls} placeholder="Answer..." />
                </div>
              ))}
            </div>
          )}

          {/* ── Urdu Tab ── */}
          {activeTab === 'urdu' && (
            <div className="bg-white rounded-xl p-6 shadow-card space-y-5" dir="rtl">
              <p className="text-sm text-primary-300 text-right">اردو ترجمہ شامل کریں۔ خالی فیلڈز انگریزی مواد استعمال کریں گی۔</p>
              <Field label="عنوان (اردو)">
                <input type="text" value={form.translations.ur.title} onChange={(e) => setUr('title', e.target.value)} maxLength={200} className={inputCls} placeholder="مثال: پاکستان میں گندم کی کاشت کا مکمل رہنما" style={{ fontFamily: "'Noto Nastaliq Urdu', serif" }} />
              </Field>
              <Field label="تعارف (اردو)">
                <textarea value={form.translations.ur.introduction} onChange={(e) => setUr('introduction', e.target.value)} maxLength={1000} rows={3} className={inputCls} placeholder="مختصر تعارف..." style={{ fontFamily: "'Noto Nastaliq Urdu', serif" }} />
              </Field>
              <Field label="مضمون (اردو)">
                <div dir="rtl">
                  <RichTextEditor
                    value={form.translations.ur.content}
                    onChange={(html) => setUr('content', html)}
                    placeholder="اردو میں مضمون لکھیں..."
                    dir="rtl"
                  />
                </div>
              </Field>
              <Field label="SEO عنوان (اردو)">
                <input type="text" value={form.translations.ur.metaTitle} onChange={(e) => setUr('metaTitle', e.target.value)} maxLength={200} className={inputCls} style={{ fontFamily: "'Noto Nastaliq Urdu', serif" }} />
              </Field>
              <Field label="میٹا تفصیل (اردو)">
                <textarea value={form.translations.ur.metaDescription} onChange={(e) => setUr('metaDescription', e.target.value)} maxLength={320} rows={3} className={inputCls} style={{ fontFamily: "'Noto Nastaliq Urdu', serif" }} />
              </Field>
            </div>
          )}

          {/* ── Settings Tab ── */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-xl p-6 shadow-card space-y-5">
              <Field label="Category" required>
                <AdminSelect
                  id="category"
                  value={form.category}
                  onChange={(v) => set('category', v)}
                  options={[
                    { value: '', label: 'Select Category' },
                    ...BLOG_CATEGORIES.map((c) => ({ value: c.slug, label: c.label })),
                  ]}
                />
              </Field>
              <Field label="Status">
                <AdminSelect
                  id="status"
                  value={form.status}
                  onChange={(v) => set('status', v)}
                  options={[
                    { value: 'draft', label: 'Draft' },
                    { value: 'published', label: 'Published' },
                  ]}
                />
              </Field>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="featured"
                  checked={form.featured}
                  onChange={(e) => set('featured', e.target.checked)}
                  className="w-4 h-4 accent-gold"
                />
                <label htmlFor="featured" className="text-sm font-medium text-primary">
                  Featured article (shown prominently on blog homepage)
                </label>
              </div>
            </div>
          )}

          {/* Bottom save bar */}
          <div className="flex gap-3 mt-6 pt-4 border-t border-primary-100">
            <button type="button" disabled={saving} onClick={(e) => handleSubmit(e, 'draft')} className="btn-secondary disabled:opacity-50">
              {savingAction === 'draft' ? <span className="inline-flex items-center gap-2"><Spinner size="sm" color="gold" />Save Draft</span> : <><FaSave className="w-4 h-4 mr-2" />Save Draft</>}
            </button>
            <button type="button" disabled={saving} onClick={(e) => handleSubmit(e, 'published')} className="btn-primary disabled:opacity-50">
              {savingAction === 'published' ? <span className="inline-flex items-center gap-2"><Spinner size="sm" color="primary" />Publish</span> : <><FaSave className="w-4 h-4 mr-2" />Publish</>}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
