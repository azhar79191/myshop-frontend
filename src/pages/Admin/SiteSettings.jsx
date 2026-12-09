import BusinessTrustSettings from '../../components/admin/BusinessTrustSettings'
import LogoImage from '../../components/ui/LogoImage'
import FaviconSettings from '../../components/admin/FaviconSettings'
import AutomationStatus from '../../components/admin/AutomationStatus'
import IntegrationSettings from '../../components/admin/IntegrationSettings'
import SearchableSelect from '../../components/admin/SearchableSelect'
import { Localized } from '../../i18n/Language'
import { T, useLanguage } from '../../i18n/Language'
import { getMediaUploadPolicy } from '../../services/galleryService'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  Building2,
  Camera,
  Check,
  Circle,
  House,
  Images,
  Palette,
  Plus,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { toast } from '../../i18n/localizedToast'
import { FormFeedback } from '../../components/ui/FormFeedback'
import SEO from '../../components/common/SEO'
import { useSiteSettingsContext } from '../../contexts/DataContext'
import { DEFAULT_SITE_SETTINGS } from '../../data/defaultSiteSettings'
import ContentSettings from '../../components/admin/ContentSettings'
import SettingsPreview from '../../components/admin/SettingsPreview'
import SettingsActions from '../../components/admin/SettingsActions'
import SettingsHistory from '../../components/admin/SettingsHistory'
import ServiceIconPicker from '../../components/admin/ServiceIconPicker'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'

const inputClass =
  'w-full rounded-xl border border-primary-700 bg-white px-4 py-3 text-sm text-primary focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20'
const sectionClass = 'space-y-5 rounded-2xl border border-[#e6e2d8] bg-white p-5 shadow-sm sm:p-7'

const settingsTabs = [
  {
    id: 'integrations',
    label: 'Integrations & Automation',
    description: 'WhatsApp, notifications, image storage and recovery email',
    icon: Settings,
  },
  {
    id: 'content',
    label: 'Content & SEO',
    description: 'Business story, page images, policies and page metadata',
    icon: BookOpen,
  },
  {
    id: 'business',
    label: 'Business',
    description: 'Contact details, social links & opening hours',
    icon: Building2,
  },
  { id: 'branding', label: 'Branding', description: 'Your logo & website colors', icon: Palette },
  {
    id: 'homepage',
    label: 'Homepage',
    description: 'Headlines, services & crop cards',
    icon: House,
  },
  { id: 'about', label: 'About', description: 'Your numbers, story & milestones', icon: BookOpen },
  {
    id: 'catalog',
    label: 'Catalog & Media',
    description: 'Categories & upload preferences',
    icon: Images,
  },
]

const SiteSettings = () => {
  const { t } = useLanguage()
  const { siteSettings, saveSiteSettings, refreshSiteSettings, uploadSiteLogo } =
    useSiteSettingsContext()
  const [form, setForm] = useState(siteSettings || DEFAULT_SITE_SETTINGS)
  const saveLock = useRef(false)
  const [saveError, setSaveError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [contentBusy, setContentBusy] = useState(false)
  const [integrationDirty, setIntegrationDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = settingsTabs.some((tab) => tab.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'business'
  const currentTab = settingsTabs.find((tab) => tab.id === activeTab)
  const [showPreview, setShowPreview] = useState(false)
  const [historyRevision, setHistoryRevision] = useState(0)
  const logoInput = useRef(null)

  const selectTab = (id) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        next.set('tab', id)
        return next
      },
      { replace: true },
    )
  }

  const handleTabKeyDown = (event, index) => {
    let nextIndex
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % settingsTabs.length
    else if (event.key === 'ArrowLeft')
      nextIndex = (index - 1 + settingsTabs.length) % settingsTabs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = settingsTabs.length - 1
    else return
    event.preventDefault()
    selectTab(settingsTabs[nextIndex].id)
    document.getElementById(`settings-tab-${settingsTabs[nextIndex].id}`)?.focus()
  }
  const [serverVideoLimit, setServerVideoLimit] = useState(100)
  useEffect(() => {
    let current = true
    getMediaUploadPolicy()
      .then((policy) => {
        if (current) setServerVideoLimit(policy.serverMaxVideoSizeMB)
      })
      .catch(() => {})
    return () => {
      current = false
    }
  }, [])
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(siteSettings?.siteLogo || '/favicon.svg')
  const [logoSaving, setLogoSaving] = useState(false)
  const hasChanges =
    Boolean(logoFile) ||
    JSON.stringify(form) !== JSON.stringify(siteSettings || DEFAULT_SITE_SETTINGS)
  useUnsavedChanges(hasChanges || integrationDirty)
  const preserveFormOnLogoUpload = useRef(false)

  useEffect(() => {
    if (preserveFormOnLogoUpload.current) {
      preserveFormOnLogoUpload.current = false
      setForm((previous) => ({
        ...previous,
        siteLogo: siteSettings.siteLogo || '',
        _revision: siteSettings._revision,
      }))
      return
    }
    setForm(siteSettings || DEFAULT_SITE_SETTINGS)
  }, [siteSettings])

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview(form.siteLogo || '/favicon.svg')
      return undefined
    }
    const objectUrl = URL.createObjectURL(logoFile)
    setLogoPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [logoFile, form.siteLogo])

  const setValue = (path, value) => {
    setForm((previous) => {
      const next = structuredClone(previous)
      const keys = path.split('.')
      let target = next
      keys.slice(0, -1).forEach((key) => {
        target = target[key]
      })
      target[keys[keys.length - 1]] = value
      return next
    })
  }

  const updateListItem = (key, index, field, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: previous[key].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }))
  }

  const addListItem = (key, item) => {
    setForm((previous) => ({ ...previous, [key]: [...previous[key], item] }))
  }

  const removeListItem = (key, index) => {
    setForm((previous) => ({
      ...previous,
      [key]: previous[key].filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (saveLock.current || logoSaving || contentBusy) return
    const invalidField = event.currentTarget.querySelector(
      'input:invalid, textarea:invalid, select:invalid',
    )
    if (invalidField) {
      selectTab(invalidField.closest('[role="tabpanel"]').dataset.tab)
      requestAnimationFrame(() => {
        let ancestor = invalidField.parentElement
        while (ancestor) {
          if (ancestor.tagName === 'DETAILS') ancestor.open = true
          ancestor = ancestor.parentElement
        }
        invalidField.focus()
        invalidField.reportValidity()
      })
      return
    }
    saveLock.current = true
    setSaveError('')
    setConflict(false)
    setSaving(true)
    try {
      let settingsToSave = form
      if (logoFile) {
        preserveFormOnLogoUpload.current = true
        const uploaded = await uploadSiteLogo(logoFile, form._revision)
        settingsToSave = { ...form, siteLogo: uploaded.siteLogo, _revision: uploaded._revision }
        setLogoFile(null)
        if (logoInput.current) logoInput.current.value = ''
      }
      const savedSettings = await saveSiteSettings(settingsToSave)
      setForm(savedSettings)
      setHistoryRevision((value) => value + 1)
      toast.success('Site settings saved')
    } catch (error) {
      setSaveError(error.message || 'Could not save site settings')
      setConflict(error.response?.status === 409)
      preserveFormOnLogoUpload.current = false
      setHistoryRevision((value) => value + 1)
      toast.error(error.response?.data?.message || error.message || 'Could not save site settings')
    } finally {
      saveLock.current = false
      setSaving(false)
    }
  }

  const handleRestoreDefaultTheme = () => {
    setValue('theme', { ...DEFAULT_SITE_SETTINGS.theme })
    toast.info('Default colors restored. Save all changes to publish them.')
  }

  const handleDiscard = () => {
    if (!window.confirm(t('Discard all unsaved changes across every tab?'))) return
    setForm(siteSettings || DEFAULT_SITE_SETTINGS)
    setLogoFile(null)
    if (logoInput.current) logoInput.current.value = ''
    toast.info('Unsaved changes discarded')
  }

  const handleLogoUpload = async () => {
    if (!logoFile) return
    setLogoSaving(true)
    preserveFormOnLogoUpload.current = true
    try {
      const updatedSettings = await uploadSiteLogo(logoFile, form._revision)
      setForm((previous) => ({
        ...previous,
        siteLogo: updatedSettings.siteLogo,
        _revision: updatedSettings._revision,
      }))
      setLogoFile(null)
      if (logoInput.current) logoInput.current.value = ''
      setHistoryRevision((value) => value + 1)
      toast.success('Website logo uploaded')
    } catch (error) {
      preserveFormOnLogoUpload.current = false
      setSaveError(error.message || 'Could not upload website logo')
      setConflict(error.response?.status === 409)
      toast.error(error.response?.data?.message || error.message || 'Could not upload website logo')
    } finally {
      setLogoSaving(false)
    }
  }

  return (
    <>
      <SEO title="Site Settings" noIndex />
      <form
        onSubmit={handleSave}
        noValidate
        data-unsaved-changes={hasChanges || integrationDirty}
        className="mx-auto max-w-6xl space-y-6"
      >
        <header className="relative overflow-hidden rounded-3xl border border-primary-700 bg-white p-6 shadow-sm sm:p-8">
          <div
            className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-gold/10"
            aria-hidden="true"
          />
          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-700">
                <Sparkles size={14} />
                <T> Make it yours</T>
              </p>
              <h1 className="text-3xl font-display font-bold text-primary">
                <T>Site Settings</T>
              </h1>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#6f7e75]">
                <T>
                  Your business, your look, your story. Choose a section to update what customers
                  see.
                </T>
              </p>
            </div>
            <div
              className="flex shrink-0 items-center gap-2 self-start rounded-full border border-primary-700 bg-cream px-4 py-2 text-xs font-medium text-primary sm:self-center"
              role="status"
              aria-live="polite"
            >
              {hasChanges || integrationDirty ? (
                <Circle size={9} fill="currentColor" className="text-gold-700" />
              ) : (
                <Check size={14} />
              )}
              <T>{hasChanges || integrationDirty ? 'Unsaved changes' : 'Settings up to date'}</T>
            </div>
          </div>
        </header>

        <SettingsHistory revision={historyRevision} />

        {showPreview && <SettingsPreview settings={form} logo={logoPreview} />}

        <fieldset disabled={saving || logoSaving || contentBusy} className="min-w-0 space-y-6">
          <div className="rounded-2xl border border-[#e6e2d8] bg-white p-2 shadow-sm">
            <Localized
              as="div"
              role="tablist"
              aria-label="Settings sections"
              className="settings-tab-scroll flex gap-1 overflow-x-auto p-1"
            >
              {settingsTabs.map(({ id, label, icon: Icon }, index) => (
                <button
                  key={id}
                  id={`settings-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === id}
                  aria-controls={`settings-panel-${id}`}
                  tabIndex={activeTab === id ? 0 : -1}
                  onClick={() => selectTab(id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`inline-flex min-h-12 shrink-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 ${activeTab === id ? 'bg-primary text-white shadow-sm' : 'text-primary-300 hover:bg-cream hover:text-primary'}`}
                >
                  <Icon size={17} aria-hidden="true" /> <T>{label}</T>
                </button>
              ))}
            </Localized>
          </div>

          <div className="px-1">
            <h2 className="text-lg font-semibold text-primary">
              <T>{currentTab.label}</T>
            </h2>
            <p className="mt-1 text-sm text-primary-300">
              <T>{currentTab.description}</T>
            </p>
          </div>

          <div
            id="settings-panel-business"
            role="tabpanel"
            aria-labelledby="settings-tab-business"
            data-tab="business"
            hidden={activeTab !== 'business'}
            className={activeTab === 'business' ? 'space-y-6' : 'hidden'}
            tabIndex={0}
          >
            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-primary">
                <T>Business identity & contact</T>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ['Business name', 'siteName'],
                  ['Tagline', 'tagline'],
                  ['Phone', 'contact.phone'],
                  ['Email', 'contact.email'],
                  ['Address', 'contact.address'],
                  ['Google Maps link', 'contact.googleMaps'],
                  ['Google Maps embed URL', 'contact.googleMapsEmbed'],
                  ['Facebook URL', 'social.facebook'],
                  ['Instagram URL', 'social.instagram'],
                  ['YouTube URL', 'social.youtube'],
                ].map(([label, path]) => (
                  <label key={path} className="block space-y-2">
                    <span className="text-sm font-medium text-primary">
                      <T>{label}</T>
                    </span>
                    <input
                      placeholder={
                        {
                          siteName: 'e.g., Bismillah Spray Center',
                          tagline: 'e.g., Trusted crop care for every farmer',
                          'contact.phone': 'e.g., 03001234567',
                          'contact.whatsapp': 'e.g., 923001234567',
                          'contact.email': 'e.g., shop@example.com',
                          'contact.address': 'Enter the complete shop address',
                          'contact.googleMaps': 'https://maps.google.com/...',
                          'contact.whatsappMessage':
                            'Hello {business}, I have a question about {page}.',
                          'contact.whatsappMessageUr':
                            'السلام علیکم {business}، مجھے {page} کے بارے میں معلومات چاہئیں۔',
                          'contact.whatsappAutoReply':
                            'Thank you for contacting us. Our team will reply soon.',
                        }[path] || `Enter ${label.toLowerCase()}`
                      }
                      className={inputClass}
                      value={path.split('.').reduce((value, key) => value?.[key], form) || ''}
                      onChange={(event) => setValue(path, event.target.value)}
                    />
                  </label>
                ))}
              </div>
            </section>

            <BusinessTrustSettings form={form} setValue={setValue} />
            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-primary">
                <T>Collection and delivery</T>
              </h2>
              <p className="text-sm text-primary-300">
                <T>Enter only arrangements confirmed by the shop.</T>
              </p>
              {[
                ['Delivery areas', 'deliveryAreas'],
                ['Delivery arrangements', 'deliveryDetails'],
                ['Shop collection', 'collectionDetails'],
              ].map(([label, key]) => (
                <label key={key} className="block space-y-2">
                  <span>
                    <T>{label}</T>
                  </span>
                  <textarea
                    placeholder={
                      key === 'heroImage'
                        ? 'https://example.com/shop.jpg'
                        : key === 'heroImageAlt'
                          ? 'Describe the photograph'
                          : key === 'responseMessage'
                            ? 'e.g., Our team will reply during shop hours.'
                            : `Enter ${key.replace(/([A-Z])/g, ' $1').toLowerCase()}`
                    }
                    className={inputClass}
                    rows={3}
                    maxLength={500}
                    value={form[key] || ''}
                    onChange={(event) => setValue(key, event.target.value)}
                  />
                </label>
              ))}
            </section>
            <section className={sectionClass}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-primary">
                    <T>Business hours</T>
                  </h2>
                  <p className="mt-1 text-sm text-primary-300">
                    <T>These hours are shown in the home page and footer.</T>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addListItem('businessHours', { day: '', hours: '' })}
                  className="inline-flex items-center gap-1 rounded-lg border border-primary-700 px-3 py-2 text-sm"
                >
                  <Plus size={15} />
                  <T> Add</T>
                </button>
              </div>
              {form.businessHours.map((item, index) => (
                <div key={`hours-${index}`} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <Localized
                    as="input"
                    className={inputClass}
                    aria-label="Day"
                    placeholder="Day or range"
                    value={item.day}
                    onChange={(event) =>
                      updateListItem('businessHours', index, 'day', event.target.value)
                    }
                  />
                  <Localized
                    as="input"
                    className={inputClass}
                    aria-label="Hours"
                    placeholder="Opening hours"
                    value={item.hours}
                    onChange={(event) =>
                      updateListItem('businessHours', index, 'hours', event.target.value)
                    }
                  />
                  <Localized
                    as="button"
                    type="button"
                    onClick={() => removeListItem('businessHours', index)}
                    className="rounded-lg px-3 text-red-600 hover:bg-red-50"
                    aria-label="Remove hours"
                  >
                    <Trash2 size={17} />
                  </Localized>
                </div>
              ))}
            </section>
          </div>

          <div
            id="settings-panel-branding"
            role="tabpanel"
            aria-labelledby="settings-tab-branding"
            data-tab="branding"
            hidden={activeTab !== 'branding'}
            className={activeTab === 'branding' ? 'space-y-6' : 'hidden'}
            tabIndex={0}
          >
            <section className={sectionClass}>
              <div>
                <h2 className="text-xl font-bold text-primary">
                  <T>Website logo</T>
                </h2>
                <p className="mt-1 text-sm text-primary-300">
                  <T>
                    The website logo keeps its original transparency. Browser and app icons use
                    separate assets.
                  </T>
                </p>
              </div>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-primary-700 p-3">
                  <LogoImage src={logoPreview} label="Website logo preview" size={72} />
                </div>
                <div className="space-y-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary-700 px-4 py-3 text-sm font-semibold text-primary transition hover:bg-primary-800">
                    <Camera size={16} />
                    <T> Choose logo</T>
                    <input
                      ref={logoInput}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0]
                        if (!file) return
                        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                          toast.error('Logo must be a JPEG, PNG, or WebP image')
                          event.target.value = ''
                          return
                        }
                        if (file.size > 5 * 1024 * 1024) {
                          toast.error('Logo must be smaller than 5MB')
                          event.target.value = ''
                          return
                        }
                        setLogoFile(file)
                      }}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleLogoUpload}
                      disabled={!logoFile || logoSaving}
                      className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Upload size={15} /> <T>{logoSaving ? 'Uploading…' : 'Upload logo'}</T>
                    </button>
                    {(form.siteLogo || logoFile) && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogoFile(null)
                          if (logoInput.current) logoInput.current.value = ''
                          setForm((previous) => ({ ...previous, siteLogo: '' }))
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border border-primary-700 px-4 py-2.5 text-sm font-semibold text-primary transition hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                        <T> Remove logo</T>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-primary-300">
                    <T>
                      Logos fit a fixed square frame without cropping or stretching. Use a tightly
                      cropped transparent PNG for the best result.
                    </T>
                  </p>
                  <p className="text-xs text-primary-300">
                    <T>
                      JPEG, PNG, or WebP, up to 5MB. Save all changes uploads your selected logo.
                      Upload logo publishes it immediately; removing it takes effect on save.
                    </T>
                  </p>
                </div>
              </div>
            </section>

            <FaviconSettings
              value={form.siteFavicon}
              onChange={(value) => setValue('siteFavicon', value)}
              onBusy={setContentBusy}
            />

            <section className={sectionClass}>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="text-xl font-bold text-primary">
                    <T>Theme</T>
                  </h2>
                  <p className="mt-1 text-sm text-primary-300">
                    <T>
                      Primary and accent colors update throughout the website and admin interface
                      after saving.
                    </T>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRestoreDefaultTheme}
                  disabled={saving}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-primary-700 px-4 py-2.5 text-sm font-semibold text-primary transition hover:border-gold hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw size={15} />
                  <T> Restore default</T>
                </button>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {[
                  ['Primary color', 'primary'],
                  ['Accent color', 'accent'],
                ].map(([label, key]) => (
                  <label
                    key={key}
                    className="flex items-center gap-4 rounded-xl border border-primary-700 p-4"
                  >
                    <Localized
                      as="input"
                      type="color"
                      value={form.theme[key]}
                      onChange={(event) => setValue(`theme.${key}`, event.target.value)}
                      className="h-12 w-16 cursor-pointer rounded border-0 bg-transparent"
                      aria-label={label}
                    />
                    <span>
                      <span className="block text-sm font-semibold text-primary">
                        <T>{label}</T>
                      </span>
                      <span className="text-sm uppercase text-primary-300">
                        <T>{form.theme[key]}</T>
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </section>
          </div>

          <div
            id="settings-panel-homepage"
            role="tabpanel"
            aria-labelledby="settings-tab-homepage"
            data-tab="homepage"
            hidden={activeTab !== 'homepage'}
            className={activeTab === 'homepage' ? 'space-y-6' : 'hidden'}
            tabIndex={0}
          >
            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-primary">
                <T>Urdu website text</T>
              </h2>
              <p>
                <T>
                  Translate your custom headlines, service descriptions, response messages, and
                  other website text. Product translations are edited with each product.
                </T>
              </p>
              {(form.urduTranslations || []).map((item, index) => (
                <div key={index} className="workflow-grid">
                  <label>
                    <T>English text</T>
                    <textarea
                      placeholder="Enter the original English text"
                      className={inputClass}
                      value={item.original}
                      onChange={(event) =>
                        setValue(
                          'urduTranslations',
                          form.urduTranslations.map((row, i) =>
                            i === index ? { ...row, original: event.target.value } : row,
                          ),
                        )
                      }
                    />
                  </label>
                  <label>
                    <T>Urdu translation</T>
                    <textarea
                      placeholder="اردو ترجمہ درج کریں"
                      className={inputClass}
                      dir="rtl"
                      value={item.translation}
                      onChange={(event) =>
                        setValue(
                          'urduTranslations',
                          form.urduTranslations.map((row, i) =>
                            i === index ? { ...row, translation: event.target.value } : row,
                          ),
                        )
                      }
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setValue(
                        'urduTranslations',
                        form.urduTranslations.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <T>Remove translation</T>
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setValue('urduTranslations', [
                    ...(form.urduTranslations || []),
                    { original: '', translation: '' },
                  ])
                }
              >
                <T>Add Urdu translation</T>
              </button>
            </section>
            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-primary">
                <T>Homepage content</T>
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {[['Headline', 'headline']].map(([label, key]) => (
                  <label key={key} className="space-y-2">
                    <span className="text-sm font-medium text-primary">
                      <T>{label}</T>
                    </span>
                    <input
                      placeholder="e.g., Trusted crop care, close to home"
                      className={inputClass}
                      value={form.homeContent[key]}
                      onChange={(event) => setValue(`homeContent.${key}`, event.target.value)}
                    />
                  </label>
                ))}
              </div>
              <div className="block space-y-2">
                <label htmlFor="homepage-description" className="text-sm font-medium text-primary">
                  <T>Homepage description</T>
                </label>
                <div className="workflow-form">
                  {[
                    [
                      'heroImage',
                      'Homepage photograph URL (upload a real shop or field image in Media, then paste its URL)',
                    ],
                    ['heroImageAlt', 'Photograph description'],
                    ['responseMessage', 'Customer response message'],
                  ].map(([key, label]) => (
                    <label key={key}>
                      <T>{label}</T>
                      <input
                        placeholder={
                          key === 'heroImage'
                            ? 'https://example.com/shop.jpg'
                            : key === 'heroImageAlt'
                              ? 'Describe the photograph'
                              : key === 'responseMessage'
                                ? 'e.g., Our team will reply during shop hours.'
                                : `Enter ${key.replace(/([A-Z])/g, ' $1').toLowerCase()}`
                        }
                        className={inputClass}
                        value={form[key] || ''}
                        onChange={(event) => setValue(key, event.target.value)}
                        maxLength={key === 'heroImage' ? 2000 : 500}
                      />
                    </label>
                  ))}
                </div>
                <textarea
                  placeholder="Describe your shop and how you help local farmers"
                  id="homepage-description"
                  className={inputClass}
                  rows={3}
                  value={form.homeContent.subheading}
                  onChange={(event) => setValue('homeContent.subheading', event.target.value)}
                />
              </div>
            </section>

            <section className={sectionClass}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-primary">
                    <T>Services</T>
                  </h2>
                  <p className="mt-1 text-sm text-primary-300">
                    <T>Displayed in the service menu, homepage and service pages.</T>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addListItem('services', {
                      title: '',
                      slug: '',
                      category: 'Farm services',
                      description: '',
                      details: '',
                      icon: 'GiSpray',
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-primary-700 px-3 py-2 text-sm"
                >
                  <Plus size={15} />
                  <T> Add</T>
                </button>
              </div>
              {form.services.map((service, index) => (
                <div
                  key={`service-${index}`}
                  className="grid gap-3 rounded-xl border border-primary-700 p-4 sm:grid-cols-[1fr_1fr_auto]"
                >
                  <Localized
                    as="input"
                    className={`${inputClass} sm:col-span-2`}
                    aria-label="Service title"
                    placeholder="Service title"
                    value={service.title}
                    onChange={(event) =>
                      updateListItem('services', index, 'title', event.target.value)
                    }
                  />
                  <Localized
                    as="button"
                    type="button"
                    onClick={() => removeListItem('services', index)}
                    className="rounded-lg px-3 text-red-600 hover:bg-red-50"
                    aria-label="Remove service"
                  >
                    <Trash2 size={17} />
                  </Localized>
                  <Localized
                    as="input"
                    className={inputClass}
                    aria-label="Service category"
                    placeholder="Service category"
                    value={service.category || ''}
                    onChange={(event) =>
                      updateListItem('services', index, 'category', event.target.value)
                    }
                  />
                  <Localized
                    as="input"
                    className={inputClass}
                    aria-label="Service URL slug"
                    placeholder="URL slug (optional)"
                    value={service.slug || ''}
                    onChange={(event) =>
                      updateListItem('services', index, 'slug', event.target.value)
                    }
                  />
                  <Localized
                    as="textarea"
                    className={`${inputClass} sm:col-span-3`}
                    aria-label="Service description"
                    rows={2}
                    placeholder="Description"
                    value={service.description}
                    onChange={(event) =>
                      updateListItem('services', index, 'description', event.target.value)
                    }
                  />
                  <Localized
                    as="textarea"
                    className={`${inputClass} sm:col-span-3`}
                    aria-label="Service page details"
                    rows={3}
                    placeholder="Service page details (optional)"
                    value={service.details || ''}
                    onChange={(event) =>
                      updateListItem('services', index, 'details', event.target.value)
                    }
                  />
                  <ServiceIconPicker
                    label={`Icon for service ${index + 1}`}
                    value={service.icon}
                    onChange={(value) => updateListItem('services', index, 'icon', value)}
                  />
                </div>
              ))}
            </section>

            <section className={sectionClass}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-primary">
                    <T>Homepage crop cards</T>
                  </h2>
                  <p className="mt-1 text-sm text-primary-300">
                    <T>Update the crop-specific descriptions shown on the homepage.</T>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addListItem('cropSolutions', { name: '', description: '' })}
                  className="inline-flex items-center gap-1 rounded-lg border border-primary-700 px-3 py-2 text-sm"
                >
                  <Plus size={15} />
                  <T> Add</T>
                </button>
              </div>
              {form.cropSolutions.map((crop, index) => (
                <div
                  key={`crop-${index}`}
                  className="grid gap-3 rounded-xl border border-primary-700 p-4 sm:grid-cols-[1fr_auto]"
                >
                  <Localized
                    placeholder="e.g., Wheat"
                    as="input"
                    className={inputClass}
                    aria-label="Crop name"
                    value={crop.name}
                    onChange={(event) =>
                      updateListItem('cropSolutions', index, 'name', event.target.value)
                    }
                  />
                  <Localized
                    as="button"
                    type="button"
                    onClick={() => removeListItem('cropSolutions', index)}
                    className="rounded-lg px-3 text-red-600 hover:bg-red-50"
                    aria-label="Remove crop"
                  >
                    <Trash2 size={17} />
                  </Localized>
                  <Localized
                    placeholder="Describe the crop and the support available"
                    as="textarea"
                    className={`${inputClass} sm:col-span-2`}
                    aria-label="Crop description"
                    rows={2}
                    value={crop.description}
                    onChange={(event) =>
                      updateListItem('cropSolutions', index, 'description', event.target.value)
                    }
                  />
                </div>
              ))}
            </section>
          </div>

          <div
            id="settings-panel-about"
            role="tabpanel"
            aria-labelledby="settings-tab-about"
            data-tab="about"
            hidden={activeTab !== 'about'}
            className={activeTab === 'about' ? 'space-y-6' : 'hidden'}
            tabIndex={0}
          >
            <section className={sectionClass}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-primary">
                  <T>About page statistics</T>
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    addListItem('aboutStats', {
                      id: `custom-${crypto.randomUUID()}`,
                      number: '',
                      label: '',
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-primary-700 px-3 py-2 text-sm"
                >
                  <Plus size={15} />
                  <T> Add</T>
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {form.aboutStats.map((stat, index) => (
                  <div
                    key={stat.id || `stat-${index}`}
                    className="grid grid-cols-[1fr_1fr_auto] gap-3"
                  >
                    <label className="col-span-full">
                      <T>Statistic type</T>
                      <SearchableSelect
                        className={inputClass}
                        value={
                          ['years', 'farmers', 'products', 'brands'].includes(stat.id)
                            ? stat.id
                            : 'custom'
                        }
                        onChange={(event) =>
                          updateListItem(
                            'aboutStats',
                            index,
                            'id',
                            event.target.value === 'custom'
                              ? `custom-${crypto.randomUUID()}`
                              : event.target.value,
                          )
                        }
                      >
                        {[
                          ['years', 'Years of Service'],
                          ['farmers', 'Happy Farmers'],
                          ['products', 'Products'],
                          ['brands', 'Brand Partners'],
                          ['custom', 'Custom statistic'],
                        ].map(([id, label]) => (
                          <option
                            key={id}
                            value={id}
                            disabled={
                              id !== 'custom' &&
                              form.aboutStats.some((row, i) => i !== index && row.id === id)
                            }
                          >
                            <T>{label}</T>
                          </option>
                        ))}
                      </SearchableSelect>
                    </label>
                    <Localized
                      placeholder="e.g., 500+"
                      as="input"
                      className={inputClass}
                      aria-label="Statistic value"
                      value={stat.number}
                      onChange={(event) =>
                        updateListItem('aboutStats', index, 'number', event.target.value)
                      }
                    />
                    <Localized
                      placeholder="e.g., Farmers served"
                      as="input"
                      className={inputClass}
                      aria-label="Statistic label"
                      value={stat.label}
                      onChange={(event) =>
                        updateListItem('aboutStats', index, 'label', event.target.value)
                      }
                    />
                    <Localized
                      as="button"
                      type="button"
                      onClick={() => removeListItem('aboutStats', index)}
                      className="rounded-lg px-3 text-red-600 hover:bg-red-50"
                      aria-label="Remove statistic"
                    >
                      <Trash2 size={17} />
                    </Localized>
                  </div>
                ))}
              </div>
            </section>

            <section className={sectionClass}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-primary">
                    <T>About page timeline</T>
                  </h2>
                  <p className="mt-1 text-sm text-primary-300">
                    <T>Edit the milestones shown on the About page.</T>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addListItem('milestones', { year: '', title: '', description: '' })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-primary-700 px-3 py-2 text-sm"
                >
                  <Plus size={15} />
                  <T> Add</T>
                </button>
              </div>
              {form.milestones.map((milestone, index) => (
                <div
                  key={`milestone-${index}`}
                  className="grid gap-3 rounded-xl border border-primary-700 p-4 sm:grid-cols-[120px_1fr_auto]"
                >
                  <Localized
                    placeholder="e.g., 2020"
                    as="input"
                    className={inputClass}
                    aria-label="Year"
                    value={milestone.year}
                    onChange={(event) =>
                      updateListItem('milestones', index, 'year', event.target.value)
                    }
                  />
                  <Localized
                    placeholder="e.g., Opened our shop"
                    as="input"
                    className={inputClass}
                    aria-label="Milestone title"
                    value={milestone.title}
                    onChange={(event) =>
                      updateListItem('milestones', index, 'title', event.target.value)
                    }
                  />
                  <Localized
                    as="button"
                    type="button"
                    onClick={() => removeListItem('milestones', index)}
                    className="rounded-lg px-3 text-red-600 hover:bg-red-50"
                    aria-label="Remove milestone"
                  >
                    <Trash2 size={17} />
                  </Localized>
                  <Localized
                    placeholder="Describe what happened in this year"
                    as="textarea"
                    className={`${inputClass} sm:col-span-2`}
                    aria-label="Milestone description"
                    rows={2}
                    value={milestone.description}
                    onChange={(event) =>
                      updateListItem('milestones', index, 'description', event.target.value)
                    }
                  />
                </div>
              ))}
            </section>
          </div>

          <div
            id="settings-panel-catalog"
            role="tabpanel"
            aria-labelledby="settings-tab-catalog"
            data-tab="catalog"
            hidden={activeTab !== 'catalog'}
            className={activeTab === 'catalog' ? 'space-y-6' : 'hidden'}
            tabIndex={0}
          >
            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-primary">
                <T>Media uploads</T>
              </h2>
              <p className="text-sm text-primary-300">
                <T>
                  Control new video uploads. Photos and videos already published stay available.
                </T>
              </p>
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.media.allowVideoUploads}
                  onChange={(event) => setValue('media.allowVideoUploads', event.target.checked)}
                />
                <T>Allow video uploads</T>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  <T>Maximum video size (MB)</T>
                </span>
                <input
                  placeholder="e.g., 50"
                  type="number"
                  min={1}
                  max={serverVideoLimit}
                  required
                  value={form.media.maxVideoSizeMB}
                  onChange={(event) => setValue('media.maxVideoSizeMB', Number(event.target.value))}
                  className={inputClass}
                />
                <small className="text-primary-300">
                  <T>Server maximum: </T>
                  <T>{serverVideoLimit}</T>
                  <T>MB. Photos and video covers are limited to 5MB.</T>
                </small>
              </label>
            </section>

            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-primary">
                <T>Manage categories</T>
              </h2>
              <p className="text-sm text-primary-300">
                <T>Add one category per line. Product, FAQ, and Media forms use these lists.</T>
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  ['Product categories', 'products'],
                  ['FAQ categories', 'faqs'],
                  ['Media categories', 'gallery'],
                ].map(([label, key]) => (
                  <label key={key} className="space-y-2">
                    <span className="text-sm font-medium text-primary">
                      <T>{label}</T>
                    </span>
                    <textarea
                      placeholder="Enter one category per line"
                      className={inputClass}
                      rows={6}
                      value={form.categories[key].join('\n')}
                      onChange={(event) =>
                        setValue(`categories.${key}`, event.target.value.split(/\r?\n/))
                      }
                      onBlur={(event) =>
                        setValue(
                          `categories.${key}`,
                          event.target.value
                            .split(/\r?\n/)
                            .map((value) => value.trim())
                            .filter(Boolean),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
            </section>
          </div>

          <div
            id="settings-panel-integrations"
            role="tabpanel"
            aria-labelledby="settings-tab-integrations"
            data-tab="integrations"
            hidden={activeTab !== 'integrations'}
            className={activeTab === 'integrations' ? 'space-y-6' : 'hidden'}
          >
            <section className={sectionClass}>
              <h3 className="text-xl font-bold">
                <T>Public WhatsApp settings</T>
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ['WhatsApp number (international digits)', 'whatsapp'],
                  ['WhatsApp message — English ({business}, {page})', 'whatsappMessage'],
                  ['WhatsApp message — Urdu ({business}, {page})', 'whatsappMessageUr'],
                  ['WhatsApp automatic reply (connected Business Platform)', 'whatsappAutoReply'],
                ].map(([label, key]) => (
                  <label key={key} className="block space-y-2">
                    <span>
                      <T>{label}</T>
                    </span>
                    {key === 'whatsapp' ? (
                      <input
                        className={inputClass}
                        inputMode="tel"
                        maxLength={50}
                        value={form.contact?.[key] || ''}
                        onChange={(event) => setValue(`contact.${key}`, event.target.value)}
                      />
                    ) : (
                      <textarea
                        className={inputClass}
                        rows={3}
                        maxLength={1500}
                        dir="auto"
                        value={form.contact?.[key] || ''}
                        onChange={(event) => setValue(`contact.${key}`, event.target.value)}
                      />
                    )}
                  </label>
                ))}
              </div>
              <button type="submit" className="harvest-button" disabled={!hasChanges || saving}>
                <T>Save public settings</T>
              </button>
            </section>
            {activeTab === 'integrations' && <AutomationStatus />}
            <IntegrationSettings
              active={activeTab === 'integrations'}
              onDirty={setIntegrationDirty}
            />
          </div>
          <div
            id="settings-panel-content"
            role="tabpanel"
            aria-labelledby="settings-tab-content"
            data-tab="content"
            hidden={activeTab !== 'content'}
            className={activeTab === 'content' ? 'space-y-6' : 'hidden'}
          >
            <ContentSettings form={form} setValue={setValue} onBusy={setContentBusy} />
          </div>
        </fieldset>

        <FormFeedback>{saveError}</FormFeedback>
        {conflict && (
          <button
            type="button"
            className="admin-action"
            disabled={saving || logoSaving || contentBusy}
            onClick={async () => {
              if (!window.confirm(t('Reloading will discard your unsaved draft. Continue?'))) return
              setSaving(true)
              try {
                const latest = await refreshSiteSettings()
                setForm(latest)
                setLogoFile(null)
                if (logoInput.current) logoInput.current.value = ''
                setSaveError('')
                setConflict(false)
              } catch (failure) {
                setSaveError(failure.message)
              } finally {
                setSaving(false)
              }
            }}
          >
            <T>Reload saved settings</T>
          </button>
        )}
        {activeTab !== 'integrations' && (
          <SettingsActions
            hasChanges={hasChanges}
            saving={saving || contentBusy}
            logoSaving={logoSaving}
            showPreview={showPreview}
            onDiscard={handleDiscard}
            onPreview={() => {
              setShowPreview((previous) => !previous)
              if (!showPreview) window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}
      </form>
    </>
  )
}

export default SiteSettings
