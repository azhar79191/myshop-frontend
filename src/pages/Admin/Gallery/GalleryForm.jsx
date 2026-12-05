import AdminLoading from '../../../components/admin/AdminLoading'
import SearchableSelect from '../../../components/admin/SearchableSelect'
import GalleryVideo from '../../Gallery/components/GalleryVideo'
import { Localized } from '../../../i18n/Language'
import { T } from '../../../i18n/Language'
import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Upload, Film, Image, Save, ArrowLeft } from 'lucide-react'
import { toast } from '../../../i18n/localizedToast'
import {
  createGalleryImage,
  updateGalleryImage,
  getGalleryImageById,
  getMediaUploadPolicy,
} from '../../../services/galleryService'
import { useDataActions } from '../../../contexts/DataContext'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import Spinner from '../../../components/loaders/Spinner'

const imageTypes = ['image/jpeg', 'image/png', 'image/webp']
const videoTypes = ['video/mp4', 'video/webm', 'video/ogg']
const inputClass =
  'w-full rounded-xl border border-primary-700 bg-white px-4 py-3 text-sm text-primary focus:ring-2 focus:ring-gold'
const GalleryForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { invalidateAndRefresh } = useDataActions()
  const settings = useSiteSettings()
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Other',
    order: 0,
    isActive: true,
    mediaType: 'image',
    videoUrl: '',
  })
  const [existing, setExisting] = useState(null)
  const [file, setFile] = useState(null)
  const [poster, setPoster] = useState(null)
  const [preview, setPreview] = useState('')
  const [posterPreview, setPosterPreview] = useState('')
  const [removePoster, setRemovePoster] = useState(false)
  const [policy, setPolicy] = useState(null)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let current = true
    Promise.all([getMediaUploadPolicy(), id ? getGalleryImageById(id) : Promise.resolve(null)])
      .then(([limits, response]) => {
        if (!current) return
        setPolicy(limits)
        if (response) {
          const item = response.data
          setExisting(item)
          setForm({
            title: item.title,
            description: item.description || '',
            category: item.category || 'Other',
            order: item.order || 0,
            isActive: item.isActive,
            mediaType: item.mediaType || 'image',
            videoUrl: item.video || '',
          })
        }
      })
      .catch((error) => {
        if (current) setLoadError(error.message || 'Could not load Media settings.')
      })
      .finally(() => {
        if (current) setFetchLoading(false)
      })
    return () => {
      current = false
    }
  }, [id])
  useEffect(() => {
    if (!file) {
      setPreview(
        existing?.mediaType === 'video'
          ? form.videoUrl || existing.video || ''
          : existing?.image || '',
      )
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file, existing, form.videoUrl])
  useEffect(() => {
    if (!poster) {
      setPosterPreview(removePoster ? '' : existing?.poster || '')
      return
    }
    const url = URL.createObjectURL(poster)
    setPosterPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [poster, existing, removePoster])

  const selectFile = (event, isPoster = false) => {
    const chosen = event.target.files?.[0]
    if (!chosen) return
    const types = isPoster || form.mediaType === 'image' ? imageTypes : videoTypes
    const max = isPoster || form.mediaType === 'image' ? 5 : policy.maxVideoSizeMB
    if (!types.includes(chosen.type) || chosen.size > max * 1024 * 1024) {
      toast.error(
        `Choose ${isPoster || form.mediaType === 'image' ? 'a JPEG, PNG, or WebP image' : 'an MP4, WebM, or Ogg video'} up to ${max}MB.`,
      )
      event.target.value = ''
      return
    }
    if (isPoster) {
      setPoster(chosen)
      setRemovePoster(false)
    } else setFile(chosen)
  }
  const submit = async (event) => {
    event.preventDefault()
    const hasVideoUrl = form.mediaType === 'video' && form.videoUrl.trim()
    if (!file && !hasVideoUrl && (!existing || (existing.mediaType || 'image') !== form.mediaType))
      return toast.error('Choose a media file or paste a Cloudinary video URL.')
    const payload = new FormData()
    Object.entries(form).forEach(([key, value]) => payload.append(key, String(value)))
    if (form.mediaType === 'video') {
      if (hasVideoUrl) payload.append('video', form.videoUrl.trim())
      else if (file) payload.append('file', file)
    } else if (file) {
      payload.append('file', file)
    }
    if (poster && form.mediaType === 'video') payload.append('poster', poster)
    if (removePoster) payload.append('removePoster', 'true')
    setSaving(true)
    setProgress(0)
    try {
      if (id) await updateGalleryImage(id, payload, setProgress)
      else await createGalleryImage(payload, setProgress)
      await invalidateAndRefresh(['gallery'])
      toast.success(id ? 'Media updated' : 'Media uploaded')
      navigate('/admin/media')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Could not save media.')
    } finally {
      setSaving(false)
    }
  }
  const update = (event) =>
    setForm((previous) => ({
      ...previous,
      [event.target.name]:
        event.target.type === 'checkbox' ? event.target.checked : event.target.value,
    }))
  const changeType = (type) => {
    setForm((previous) => ({ ...previous, mediaType: type, videoUrl: '' }))
    setFile(null)
    setPoster(null)
    setRemovePoster(false)
  }
  if (fetchLoading) return <AdminLoading />
  if (loadError)
    return (
      <div role="alert" className="rounded-xl bg-white p-8">
        <p>
          <T>{loadError}</T>
        </p>
        <Link to="/admin/media" className="btn-secondary mt-4">
          <T>Back to Media</T>
        </Link>
      </div>
    )
  const displayPreview =
    file || !existing || (existing.mediaType || 'image') === form.mediaType ? preview : ''
  return (
    <div>
      <div className="flex items-start gap-4 mb-6">
        <Localized as={Link} to="/admin/media" aria-label="Back to Media" className="p-2">
          <ArrowLeft size={22} />
        </Localized>
        <div>
          <h1 className="text-2xl font-bold text-primary">
            <T>{id ? 'Edit media' : 'Upload media'}</T>
          </h1>
          <p className="text-sm text-primary-300 mt-2">
            <T>Upload photos and videos directly to your server.</T>
          </p>
        </div>
      </div>
      <form onSubmit={submit} className="bg-white border border-primary-700 rounded-2xl p-5 sm:p-7">
        <fieldset disabled={saving} className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-5">
            <fieldset>
              <legend className="text-sm font-semibold mb-3">
                <T>Media type</T>
              </legend>
              <div className="flex gap-3">
                {[
                  ['image', Image, 'Photo'],
                  ['video', Film, 'Video'],
                ].map(([type, Icon, label]) => (
                  <label
                    key={type}
                    className={`flex flex-1 items-center gap-3 rounded-xl border p-4 cursor-pointer ${form.mediaType === type ? 'border-primary bg-primary-800' : 'border-primary-700'}`}
                  >
                    <input
                      type="radio"
                      name="mediaType"
                      value={type}
                      checked={form.mediaType === type}
                      onChange={() => changeType(type)}
                      disabled={
                        type === 'video' &&
                        !policy.allowVideoUploads &&
                        existing?.mediaType !== 'video'
                      }
                    />
                    <Icon size={20} />
                    <T>{label}</T>
                  </label>
                ))}
              </div>
              {!policy.allowVideoUploads && (
                <p className="text-xs text-primary-300 mt-2">
                  <T>New video uploads are disabled in Site Settings.</T>
                </p>
              )}
            </fieldset>
            <label className="block space-y-2">
              <span className="text-sm font-medium">
                <T>Title *</T>
              </span>
              <input
                placeholder="e.g., Wheat field visit"
                required
                maxLength={100}
                name="title"
                value={form.title}
                onChange={update}
                className={inputClass}
              />
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium">
                <T>Description</T>
              </span>
              <textarea
                placeholder="Describe this photo or video (optional)"
                rows={4}
                maxLength={500}
                name="description"
                value={form.description}
                onChange={update}
                className={inputClass}
              />
            </label>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  <T>Category</T>
                </span>
                <SearchableSelect
                  name="category"
                  value={form.category}
                  onChange={update}
                  className={inputClass}
                >
                  {[...new Set([...settings.categories.gallery, form.category])].map((category) => (
                    <option key={category} value={category}>
                      <T>{category}</T>
                    </option>
                  ))}
                </SearchableSelect>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  <T>Display order</T>
                </span>
                <input
                  placeholder="e.g., 0"
                  type="number"
                  name="order"
                  value={form.order}
                  onChange={update}
                  className={inputClass}
                />
                <small className="text-primary-300">
                  <T>Lower numbers appear first.</T>
                </small>
              </label>
            </div>
            {form.mediaType === 'video' && (
              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  <T>Video URL (Cloudinary)</T>
                </span>
                <input
                  placeholder="https://res.cloudinary.com/your-cloud/video/upload/your-video.mp4"
                  type="url"
                  name="videoUrl"
                  value={form.videoUrl}
                  onChange={update}
                  className={inputClass}
                />
                <small className="text-primary-300">
                  <T>Paste a Cloudinary video link to store only the URL in the database (no file upload).</T>
                </small>
              </label>
            )}
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" name="isActive" checked={form.isActive} onChange={update} />
              <T>Visible on the website</T>
            </label>
          </div>
          <div className="space-y-5">
            <div className="rounded-xl border border-dashed border-primary-600 p-4 bg-surface">
              {displayPreview ? (
                form.mediaType === 'video' ? (
                  <GalleryVideo
                    key={displayPreview}
                    item={{ video: displayPreview, poster: posterPreview, title: form.title }}
                  />
                ) : (
                  <Localized
                    as="img"
                    src={displayPreview}
                    alt="Media preview"
                    className="w-full h-64 object-contain rounded-lg"
                  />
                )
              ) : (
                <div className="h-48 flex flex-col items-center justify-center gap-3 text-primary-300">
                  <Upload size={36} />
                  <p>
                    <T>Choose a </T>
                    <T>{form.mediaType === 'video' ? 'video' : 'photo'}</T>
                    <T> from your device</T>
                  </p>
                </div>
              )}
              <label className="block mt-4 text-sm font-medium">
                <T>{displayPreview ? 'Replace file' : 'Choose file'}</T>
                <input
                  key={form.mediaType}
                  type="file"
                  accept={form.mediaType === 'video' ? videoTypes.join(',') : imageTypes.join(',')}
                  onChange={(event) => selectFile(event)}
                  disabled={saving || (form.mediaType === 'video' && !policy.allowVideoUploads)}
                  className="block w-full mt-2 text-sm"
                />
              </label>
              <p className="text-xs text-primary-300 mt-3">
                <T>
                  {form.mediaType === 'video'
                    ? `MP4 (recommended), WebM or Ogg. Up to ${policy.maxVideoSizeMB}MB. Playback depends on browser codec support.`
                    : 'JPEG, PNG or WebP. Up to 5MB.'}
                </T>
              </p>
            </div>
            {form.mediaType === 'video' && (
              <div className="rounded-xl border border-primary-700 p-4">
                <label className="block text-sm font-medium">
                  <T>Video cover (optional)</T>
                  <input
                    type="file"
                    accept={imageTypes.join(',')}
                    onChange={(event) => selectFile(event, true)}
                    className="block mt-3 w-full text-sm"
                  />
                </label>
                <p className="text-xs text-primary-300 mt-2">
                  <T>A JPEG, PNG or WebP thumbnail, up to 5MB.</T>
                </p>
                {posterPreview && (
                  <>
                    <Localized
                      as="img"
                      src={posterPreview}
                      alt="Video cover preview"
                      className="mt-3 w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      className="mt-2 text-sm text-red-600"
                      onClick={() => {
                        setPoster(null)
                        setRemovePoster(true)
                      }}
                    >
                      <T>Remove cover</T>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </fieldset>
        {saving && (
          <div className="mt-6" role="status">
            <p className="text-sm mb-2">
              <T>
                {progress === 100 ? 'Upload received. Saving media…' : `Uploading… ${progress}%`}
              </T>
            </p>
            <progress value={progress} max={100} className="w-full" />
          </div>
        )}
        <div className="flex justify-end gap-3 border-t border-primary-700 mt-7 pt-5">
          <button
            type="button"
            disabled={saving}
            onClick={() => navigate('/admin/media')}
            className="btn-secondary"
          >
            <T>Cancel</T>
          </button>
          <button disabled={saving} type="submit" className="btn-primary gap-2">
            {saving ? <Spinner size="sm" /> : <Save size={17} />}
            <T>{saving ? 'Saving…' : id ? 'Save changes' : 'Upload media'}</T>
          </button>
        </div>
      </form>
    </div>
  )
}
export default GalleryForm
