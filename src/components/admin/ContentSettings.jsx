import SearchableSelect from './SearchableSelect'
import { useEffect, useState } from 'react'
import { T, Localized } from '../../i18n/Language'
import { useGallery } from '../../hooks/useGallery'
import { uploadFile } from '../../api/axios'
import api from '../../api/axios'
import { FormFeedback } from '../ui/FormFeedback'
const fieldClass =
  'w-full rounded-xl border border-primary-700 bg-white px-4 py-3 text-sm text-primary'
function BilingualField({ label, value, onChange, maxLength = 3000, required = false }) {
  return (
    <fieldset className="content-bilingual">
      <legend className="font-semibold">
        <T>{label}</T>
      </legend>
      {['en', 'ur'].map((language) => (
        <label key={language}>
          <span>
            <T>{language === 'en' ? 'English text' : 'Urdu translation'}</T>
          </span>
          <textarea
            placeholder={language === 'ur' ? 'اردو ترجمہ درج کریں' : `Enter ${label.toLowerCase()}`}
            required={required && language === 'en'}
            className={fieldClass}
            rows={3}
            dir={language === 'ur' ? 'rtl' : 'ltr'}
            value={value?.[language] || ''}
            maxLength={maxLength}
            onChange={(event) => onChange({ ...value, [language]: event.target.value })}
          />
        </label>
      ))}
    </fieldset>
  )
}
const homeLabels = {
  hero: 'Hero',
  categories: 'Categories',
  crops: 'Crops',
  products: 'Products',
  enquiry: 'Crop enquiry',
  services: 'Services',
  ordering: 'Ordering guide',
  hours: 'Business Hours',
  testimonials: 'Testimonials',
}
const pageLabels = {
  '/': 'Home',
  '/about': 'About',
  '/products': 'Products',
  '/services': 'Services',
  '/brands': 'Brands',
  '/media': 'Media',
  '/contact': 'Contact',
  '/privacy-policy': 'Privacy Policy',
  '/terms-and-conditions': 'Terms and Conditions',
  '/shipping-policy': 'Delivery and Collection',
  '/returns-policy': 'Returns, Refunds and Cancellations',
}
const imageLabels = {
  home: 'Home',
  about: 'About',
  products: 'Products',
  services: 'Services',
  brands: 'Brands',
  media: 'Media',
  contact: 'Contact',
  faq: 'FAQ',
  privacy: 'Privacy Policy',
  terms: 'Terms and Conditions',
  mission: 'Mission',
}
export default function ContentSettings({ form, setValue, onBusy }) {
  const { galleryImages } = useGallery()
  const [configuration, setConfiguration] = useState(null)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    api
      .get('/site-settings/configuration', { _skipCache: true })
      .then((result) => {
        if (active) setConfiguration(result.data.data)
      })
      .catch((failure) => {
        if (active) setError(failure.message)
      })
    return () => {
      active = false
    }
  }, [retry])
  const setImage = (key, field, value) => {
    if (key !== 'home') return setValue(`pageImages.${key}.${field}`, value)
    if (field === 'src') setValue('heroImage', value)
    else {
      setValue('heroImageAlt', value.en)
      setValue('heroImageAltUr', value.ur)
    }
  }
  const upload = async (key, event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('Choose an image no larger than 5MB')
      return
    }
    setUploading(key)
    onBusy(true)
    setError('')
    try {
      const response = await uploadFile('/site-settings/images', file)
      setImage(key, 'src', response.data.data.src)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setUploading('')
      onBusy(false)
    }
  }
  const move = (index, direction) => {
    const rows = [...form.homepageSections]
    ;[rows[index], rows[index + direction]] = [rows[index + direction], rows[index]]
    setValue('homepageSections', rows)
  }
  return (
    <div className="content-settings space-y-6">
      <FormFeedback>{error}</FormFeedback>
      <section className="workflow-card">
        <h2>
          <T>Configuration status</T>
        </h2>
        <p>
          <T>
            These checks show whether settings are present, without displaying credentials. They do
            not test the external services.
          </T>
        </p>
        <div className="workflow-grid">
          {[
            [configuration?.cloudUploads || configuration?.durableLocalMedia, 'Media storage'],
            [configuration?.passwordRecovery, 'Password recovery email'],
            [configuration?.leadNotifications, 'External inquiry alerts'],
            [Boolean(import.meta.env.VITE_GA_MEASUREMENT_ID), 'Analytics'],
            [Boolean(import.meta.env.VITE_API_BASE_URL), 'Explicit API URL'],
            [Boolean(import.meta.env.VITE_SITE_URL), 'Explicit website URL'],
          ].map(([ready, label]) => (
            <div key={label}>
              <strong>
                <T>{label}</T>
              </strong>
              <p>
                <T>
                  {ready === undefined ? 'Not checked' : ready ? 'Configured' : 'Not configured'}
                </T>
              </p>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setError('')
            setRetry((value) => value + 1)
          }}
        >
          <T>Refresh</T>
        </button>
      </section>
      <section className="workflow-card">
        <h2>
          <T>Business story</T>
        </h2>
        <label>
          <T>Founding year</T>
          <input
            placeholder="e.g., 2000"
            className={fieldClass}
            required
            type="number"
            min="1800"
            max={new Date().getFullYear()}
            value={form.aboutContent.foundedYear}
            onChange={(event) => setValue('aboutContent.foundedYear', event.target.value)}
          />
        </label>
        {[
          ['Introduction', 'introduction'],
          ['Mission', 'mission'],
          ['Vision', 'vision'],
          ['Values', 'values'],
          ['Footer description', 'footerDescription'],
        ].map(([label, key]) => (
          <BilingualField
            key={key}
            label={label}
            value={form.aboutContent[key]}
            onChange={(value) => setValue(`aboutContent.${key}`, value)}
          />
        ))}
        <p>
          <T>
            Business figures are shared with the About statistics. Edit those figures in the About
            tab.
          </T>
        </p>
        <details>
          <summary>
            <T>Our Core Values</T>
          </summary>
          {form.aboutContent.coreValues.map((item, index) => (
            <div key={index}>
              <BilingualField
                label="Title"
                maxLength={200}
                value={item.title}
                onChange={(value) =>
                  setValue(
                    'aboutContent.coreValues',
                    form.aboutContent.coreValues.map((row, i) =>
                      i === index ? { ...row, title: value } : row,
                    ),
                  )
                }
              />
              <BilingualField
                label="Description"
                maxLength={2000}
                value={item.description}
                onChange={(value) =>
                  setValue(
                    'aboutContent.coreValues',
                    form.aboutContent.coreValues.map((row, i) =>
                      i === index ? { ...row, description: value } : row,
                    ),
                  )
                }
              />
            </div>
          ))}
        </details>
      </section>
      <section className="workflow-card">
        <h2>
          <T>Map coordinates</T>
        </h2>
        <p>
          <T>The map uses these coordinates unless a Google Maps embed URL is set.</T>
        </p>
        <div className="workflow-grid">
          {[
            ['Latitude', 'latitude', 90],
            ['Longitude', 'longitude', 180],
          ].map(([label, key, limit]) => (
            <label key={key}>
              <T>{label}</T>
              <input
                placeholder={key === 'latitude' ? 'e.g., 30.1639' : 'e.g., 73.5689'}
                className={fieldClass}
                type="number"
                required
                min={-limit}
                max={limit}
                step="any"
                value={form.contact[key] ?? ''}
                onChange={(event) =>
                  setValue(
                    `contact.${key}`,
                    event.target.value === '' ? '' : Number(event.target.value),
                  )
                }
              />
            </label>
          ))}
        </div>
      </section>
      <section className="workflow-card">
        <h2>
          <T>Homepage sections</T>
        </h2>
        <p>
          <T>Keep the hero first. Show, hide or reorder the remaining sections.</T>
        </p>
        {form.homepageSections.map((section, index) => (
          <div className="content-section-row" key={section.id}>
            <label>
              <input
                type="checkbox"
                checked={section.enabled}
                disabled={index === 0}
                onChange={(event) =>
                  setValue(
                    'homepageSections',
                    form.homepageSections.map((row) =>
                      row.id === section.id ? { ...row, enabled: event.target.checked } : row,
                    ),
                  )
                }
              />
              <T>{homeLabels[section.id]}</T>
            </label>
            <div>
              <button type="button" disabled={index < 2} onClick={() => move(index, -1)}>
                <T>Move up</T>
              </button>
              <button
                type="button"
                disabled={index === 0 || index === form.homepageSections.length - 1}
                onClick={() => move(index, 1)}
              >
                <T>Move down</T>
              </button>
            </div>
          </div>
        ))}
      </section>
      <section className="workflow-card">
        <h2>
          <T>Page images</T>
        </h2>
        <p>
          <T>
            Choose an existing media image, upload a photo or enter an HTTPS image URL. Save all
            changes to publish the selection.
          </T>
        </p>
        {Object.entries({
          home: {
            src: form.heroImage,
            alt: { en: form.heroImageAlt, ur: form.heroImageAltUr || '' },
          },
          ...form.pageImages,
        }).map(([key, image]) => (
          <details key={key}>
            <summary>
              <T>{imageLabels[key]}</T>
            </summary>
            {image.src && (
              <img src={image.src} alt="" className="content-image-preview" loading="lazy" />
            )}
            <label>
              <T>Image URL</T>
              <input
                placeholder="https://example.com/image.jpg"
                type="url"
                pattern="https://.*"
                className={fieldClass}
                value={image.src}
                onChange={(event) => setImage(key, 'src', event.target.value)}
              />
            </label>
            <label>
              <T>Choose from Media</T>
              <SearchableSelect
                className={fieldClass}
                value=""
                onChange={(event) => {
                  if (event.target.value) setImage(key, 'src', event.target.value)
                }}
              >
                <option value="">
                  <T>Select an image</T>
                </option>
                {galleryImages
                  .filter((item) => item.mediaType !== 'video' && item.image)
                  .map((item) => (
                    <option value={item.image} key={item._id}>
                      {item.title}
                    </option>
                  ))}
              </SearchableSelect>
            </label>
            <label>
              <T>{uploading === key ? 'Uploading...' : 'Upload image'}</T>
              <Localized
                as="input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={Boolean(uploading) || !configuration?.cloudUploads}
                onChange={(event) => upload(key, event)}
              />
            </label>
            <BilingualField
              label="Image description"
              maxLength={500}
              value={image.alt}
              onChange={(value) => setImage(key, 'alt', value)}
            />
          </details>
        ))}
      </section>
      <section className="workflow-card">
        <h2>
          <T>Page content and SEO</T>
        </h2>
        <p>
          <T>
            {
              'Use {{businessName}} in text to insert the current business name. Empty SEO fields use the page heading and introduction.'
            }
          </T>
        </p>
        {Object.keys(form.pageContent).map((path) => (
          <details key={path}>
            <summary>
              <T>{pageLabels[path]}</T>
            </summary>
            {path !== '/' && (
              <BilingualField
                label="Page heading"
                maxLength={300}
                value={form.pageContent[path].heading}
                onChange={(value) =>
                  setValue('pageContent', {
                    ...form.pageContent,
                    [path]: { ...form.pageContent[path], heading: value },
                  })
                }
              />
            )}
            {!['/', '/about'].includes(path) ? (
              <BilingualField
                label="Page introduction"
                value={form.pageContent[path].intro}
                onChange={(value) =>
                  setValue('pageContent', {
                    ...form.pageContent,
                    [path]: { ...form.pageContent[path], intro: value },
                  })
                }
              />
            ) : (
              <p>
                <T>
                  Edit the introduction in Homepage or Business story to keep every section
                  consistent.
                </T>
              </p>
            )}
            {[
              ['SEO title', 'title', 200],
              ['SEO description', 'description', 600],
            ].map(([label, key, max]) => (
              <BilingualField
                key={key}
                label={label}
                maxLength={max}
                value={form.seoPages[path][key]}
                onChange={(value) =>
                  setValue('seoPages', {
                    ...form.seoPages,
                    [path]: { ...form.seoPages[path], [key]: value },
                  })
                }
              />
            ))}
            <label>
              <T>Social sharing image URL</T>
              <input
                placeholder="https://example.com/image.jpg"
                className={fieldClass}
                type="url"
                pattern="https://.*"
                value={form.seoPages[path].image}
                onChange={(event) =>
                  setValue('seoPages', {
                    ...form.seoPages,
                    [path]: { ...form.seoPages[path], image: event.target.value },
                  })
                }
              />
            </label>
          </details>
        ))}
      </section>
      <section className="workflow-card">
        <h2>
          <T>Policy content</T>
        </h2>
        <p>
          <T>
            Revision dates change only when policy text changes. Text is displayed safely without
            HTML.
          </T>
        </p>
        {['privacy', 'terms', 'shipping', 'returns'].map((key) => (
          <details key={key}>
            <summary>
              <T>
                {
                  {
                    privacy: 'Privacy Policy',
                    terms: 'Terms and Conditions',
                    shipping: 'Delivery and Collection',
                    returns: 'Returns, Refunds and Cancellations',
                  }[key]
                }
              </T>
            </summary>
            {form.policies[key].sections.map((section, index) => (
              <div className="content-policy-section" key={index}>
                <BilingualField
                  required
                  label="Section heading"
                  maxLength={300}
                  value={section.title}
                  onChange={(value) =>
                    setValue(
                      `policies.${key}.sections`,
                      form.policies[key].sections.map((row, i) =>
                        i === index ? { ...row, title: value } : row,
                      ),
                    )
                  }
                />
                <BilingualField
                  required
                  label="Section text"
                  maxLength={10000}
                  value={section.body}
                  onChange={(value) =>
                    setValue(
                      `policies.${key}.sections`,
                      form.policies[key].sections.map((row, i) =>
                        i === index ? { ...row, body: value } : row,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  disabled={form.policies[key].sections.length <= 1}
                  onClick={() =>
                    setValue(
                      `policies.${key}.sections`,
                      form.policies[key].sections.filter((_, i) => i !== index),
                    )
                  }
                >
                  <T>Remove section</T>
                </button>
              </div>
            ))}
            <button
              type="button"
              disabled={form.policies[key].sections.length >= 30}
              onClick={() =>
                setValue(`policies.${key}.sections`, [
                  ...form.policies[key].sections,
                  { title: { en: '', ur: '' }, body: { en: '', ur: '' } },
                ])
              }
            >
              <T>Add section</T>
            </button>
          </details>
        ))}
      </section>
    </div>
  )
}
