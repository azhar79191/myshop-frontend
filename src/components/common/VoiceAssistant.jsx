import { T, useLanguage } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import { X, Volume2, Phone, Send } from 'lucide-react'
import VoiceRecorder from './VoiceRecorder'
import api from '../../api/axios'
import { useSiteSettings } from '../../hooks/useSiteSettings'
export default function VoiceAssistant({ open, onClose }) {
  const { t } = useLanguage()
  const [audio, setAudio] = useState(null),
    [phone, setPhone] = useState(''),
    [category, setCategory] = useState('crop'),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [error, setError] = useState('')
  const player = useRef(null),
    promptUrl = useRef(''),
    closeButton = useRef(null)
  const settings = useSiteSettings()
  const stopPrompt = () => {
    player.current?.pause()
    if (promptUrl.current) URL.revokeObjectURL(promptUrl.current)
    promptUrl.current = ''
  }
  useEffect(() => () => stopPrompt(), [])
  const play = async (key) => {
    stopPrompt()
    try {
      const response = await api.get(`/voice/prompts/${key}`, {
        responseType: 'blob',
        _skipCache: true,
      })
      promptUrl.current = URL.createObjectURL(response.data)
      player.current = new Audio(promptUrl.current)
      await player.current.play()
    } catch {
      setError('پنجابی آواز ہن تک ریکارڈ نہیں ہوئی۔ You can still record a message or call us.')
    }
  }
  const close = () => {
    stopPrompt()
    onClose()
  }
  useEffect(() => {
    if (!open) return undefined
    closeButton.current?.focus()
    const escape = (e) => {
      if (e.key === 'Escape') {
        stopPrompt()
        onClose()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [open, onClose])
  const submit = async (e) => {
    e.preventDefault()
    if (!audio || busy) return
    setBusy(true)
    setError('')
    const data = new FormData()
    data.append(
      'audio',
      audio,
      'message.' +
        (audio.type.includes('mp4') ? 'mp4' : audio.type.includes('ogg') ? 'ogg' : 'webm'),
    )
    data.append('phone', phone)
    data.append('category', category)
    try {
      await api.post('/voice', data, { headers: { 'Content-Type': undefined }, timeout: 60000 })
      setSent(true)
      setAudio(null)
      void play('received')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {open && (
        <section
          id="voice-assistant"
          role="region"
          aria-label={t('Bolo Kisan voice enquiry')}
          className="contact-voice-panel"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              <T>بولو کسان · Bolo Kisan</T>
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={t('Close voice assistant')}
              ref={closeButton}
              className="p-2"
            >
              <X />
            </button>
          </div>
          <button
            type="button"
            onClick={() => play(sent ? 'received' : 'welcome')}
            className="mb-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-100 p-3 font-bold"
          >
            <Volume2 />
            <T>پنجابی وچ سنو · Listen</T>
          </button>
          {sent ? (
            <div role="status" className="space-y-4">
              <p dir="rtl" className="text-lg">
                تہاڈا پیغام مل گیا اے۔ ساڈی ٹیم فون کرے گی۔
              </p>
              <p>
                <T>Message received. Our team will call you.</T>
              </p>
              <button
                onClick={() => {
                  setSent(false)
                  setError('')
                }}
                className="rounded-lg border p-3"
              >
                <T>نواں پیغام · New message</T>
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <p dir="rtl">اپنا مسئلہ ریکارڈ کرو، نمبر دیو تے بھیج دیو۔</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  ['crop', '🌾', 'فصل'],
                  ['product', '🛍️', 'پراڈکٹ'],
                  ['service', '🚜', 'سپرے'],
                ].map(([key, icon, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={category === key}
                    onClick={() => setCategory(key)}
                    className={`rounded-xl border p-3 ${category === key ? 'border-primary bg-green-50' : 'border-gray-200'}`}
                  >
                    <span className="block text-2xl">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
              <VoiceRecorder onChange={setAudio} disabled={busy} />
              <label className="block space-y-2">
                <span>
                  <T>فون نمبر · Phone number</T>
                </span>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  pattern="(\+92|0092|0)3[0-9]{9}"
                  placeholder="03001234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border p-3 text-lg"
                />
              </label>
              <p className="text-xs text-gray-600">
                <T>
                  Sending shares your recording and number with our staff for a callback. صرف ساڈا
                  عملہ تہاڈا پیغام سنے گا۔
                </T>
              </p>
              <button
                disabled={!audio || busy}
                className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary p-3 text-lg font-bold text-white disabled:opacity-40"
              >
                <Send />
                {busy ? 'بھیج رہے آں…' : 'بھیجو · Send'}
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="my-3 text-sm text-red-700">
              {t(error)}
            </p>
          )}
          {settings.contact?.phone && (
            <a
              href={`tel:${settings.contact.phone.replace(/[^+\d]/g, '')}`}
              className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl border p-3"
            >
              <Phone />
              <T>فون کرو · Call us</T>
            </a>
          )}
        </section>
      )}
    </>
  )
}
