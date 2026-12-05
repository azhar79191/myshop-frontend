import { useRef, useState } from 'react'
import { Camera, Trash2 } from 'lucide-react'
import { Localized, T } from '../../i18n/Language'
import { uploadFile } from '../../api/axios'
import { faviconUrl } from '../../utils/siteFavicon'

export default function FaviconSettings({ value, onChange, onBusy }) {
  const lock = useRef(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const choose = async (event) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file || lock.current) return
    setError('')
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Favicon must be a JPEG, PNG, or WebP image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Favicon must be smaller than 5MB')
      return
    }
    lock.current = true
    setUploading(true)
    onBusy(true)
    try {
      const response = await uploadFile('/site-settings/images', file)
      const source = response.data?.data?.src
      if (!source || faviconUrl(source) === '/favicon.svg')
        throw new Error('Could not upload favicon')
      onChange(source)
    } catch (failure) {
      setError(failure.response?.data?.message || failure.message || 'Could not upload favicon')
    } finally {
      lock.current = false
      setUploading(false)
      onBusy(false)
    }
  }
  return (
    <section className="space-y-5 rounded-2xl border border-[#e6e2d8] bg-white p-5 shadow-sm sm:p-7">
      <div>
        <h2 className="text-xl font-bold text-primary">
          <T>Browser favicon</T>
        </h2>
        <p className="mt-1 text-sm text-primary-300">
          <T>
            This icon appears in the browser tab. It is separate from your website logo and app
            icons.
          </T>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-5">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-primary-700">
          <Localized
            as="img"
            src={faviconUrl(value)}
            width="32"
            height="32"
            alt="Favicon preview"
            className="object-contain"
          />
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary-700 px-4 py-3 text-sm font-semibold text-primary">
              <Camera size={16} aria-hidden="true" />
              <T>{uploading ? 'Uploading…' : 'Choose favicon'}</T>
              <input
                name="favicon"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                disabled={uploading}
                onChange={choose}
              />
            </label>
            {value && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  onChange('')
                  setError('')
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-primary-700 px-4 py-3 text-sm font-semibold text-primary"
              >
                <Trash2 size={16} aria-hidden="true" />
                <T>Remove favicon</T>
              </button>
            )}
          </div>
          <p className="text-xs text-primary-300">
            <T>
              Use a square PNG for best results. JPEG, PNG, or WebP, up to 5MB. Save all changes to
              publish; removing restores the default favicon.
            </T>
          </p>
          {uploading && (
            <p role="status" className="text-sm text-primary">
              <T>Uploading favicon…</T>
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-600">
              <T>{error}</T>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
