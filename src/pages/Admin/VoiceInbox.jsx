import { T, useLanguage } from '../../i18n/Language'
import { useCallback, useEffect, useRef, useState } from 'react'
import api from '../../api/axios'
import VoiceRecorder from '../../components/common/VoiceRecorder'
import { getAdminUser } from '../../services/authService'
const scripts = {
  welcome:
    'السلام علیکم! بسم اللہ سپرے سنٹر ولوں جی آیاں نوں۔ فصل، پراڈکٹ یا سپرے والا بٹن دباؤ۔ مائیک دباؤ تے اپنا مسئلہ دسو۔ فیر روکو، اپنا فون نمبر لکھو تے بھیجو والا بٹن دباؤ۔ ساڈی ٹیم تہانوں فون کرے گی۔',
  received: 'تہاڈا پیغام سانوں مل گیا اے۔ مہربانی! ساڈی ٹیم تہانوں چھیتی فون کرے گی۔',
}
export default function VoiceInbox() {
  const { t } = useLanguage()
  const [rows, setRows] = useState([]),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [prompt, setPrompt] = useState('welcome'),
    [recording, setRecording] = useState(null),
    [voiceSource, setVoiceSource] = useState('record'),
    [uploadPreview, setUploadPreview] = useState(''),
    [busy, setBusy] = useState(false),
    [audioUrl, setAudioUrl] = useState(''),
    [playing, setPlaying] = useState(''),
    [loading, setLoading] = useState(true)
  useEffect(() => {
    if (voiceSource !== 'upload' || !recording) {
      setUploadPreview('')
      return undefined
    }
    const url = URL.createObjectURL(recording)
    setUploadPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [recording, voiceSource])
  const chooseAudio = (event) => {
    const file = event.target.files?.[0]
    setRecording(null)
    setError('')
    setNotice('')
    if (!file) return
    const extension = file.name.split('.').pop().toLowerCase()
    const mime = {
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      m4a: 'audio/mp4',
      mp4: 'audio/mp4',
      webm: 'audio/webm',
      ogg: 'audio/ogg',
    }[extension]
    if (!mime || !file.size || file.size > 3 * 1024 * 1024) {
      setError('Choose an MP3, WAV, M4A, MP4, WebM or OGG audio file under 3 MB.')
      event.target.value = ''
      return
    }
    setRecording(new File([file], file.name, { type: mime }))
  }
  const requestVersion = useRef(0)
  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.get('/voice', { _skipCache: true })
      setRows(response.data.data)
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    void load()
  }, [load])
  useEffect(
    () => () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    },
    [audioUrl],
  )
  useEffect(
    () => () => {
      requestVersion.current++
    },
    [],
  )
  const listen = async (id) => {
    const version = ++requestVersion.current
    try {
      const response = await api.get(`/voice/${id}/audio`, {
        responseType: 'blob',
        _skipCache: true,
      })
      if (version !== requestVersion.current) return
      setAudioUrl(URL.createObjectURL(response.data))
      setPlaying(id)
    } catch (e) {
      setError(e.message)
    }
  }
  const mark = async (id, status) => {
    try {
      await api.put(`/voice/${id}`, { status })
      await load()
    } catch (e) {
      setError(e.message)
    }
  }
  const savePrompt = async () => {
    if (!recording || busy) return
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const data = new FormData()
      data.append('audio', recording, 'prompt')
      await api.put(`/voice/prompts/${prompt}`, data, {
        headers: { 'Content-Type': undefined },
        timeout: 60000,
      })
      setNotice('Punjabi recording saved. Visitors can now play it.')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1>
            <T>Voice enquiries</T>
          </h1>
          <p className="text-sm text-gray-600">
            <T>Listen to farmers and call them back. Latest 100 messages.</T>
          </p>
        </div>
        <button onClick={load} disabled={loading} className="rounded-lg border px-4 py-2">
          <T>Refresh</T>
        </button>
      </header>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
          {t(error)}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg bg-green-50 p-3">
          {t(notice)}
        </p>
      )}
      {getAdminUser()?.role === 'superadmin' && (
        <section className="space-y-4 rounded-xl border bg-white p-5">
          <h2>
            <T>Punjabi male voice prompts</T>
          </h2>
          <p className="text-sm text-gray-600">
            <T>
              Ask a Punjabi-speaking man to read the script below. Record and save each prompt.
              These are real recordings; no AI voice or external service is used. Saving replaces
              the existing prompt.
            </T>
          </p>
          <label className="block">
            <T>Prompt</T>
            <select
              disabled={busy}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value)
                setRecording(null)
                setNotice('')
              }}
              className="ml-3 rounded-lg border p-2"
            >
              <option value="welcome">
                <T>Welcome and instructions</T>
              </option>
              <option value="received">
                <T>Message received</T>
              </option>
            </select>
          </label>
          <p dir="rtl" lang="pa-Arab" className="rounded-lg bg-amber-50 p-4 text-xl leading-loose">
            {scripts[prompt]}
          </p>
          <div className="flex gap-2" aria-label={t('Voice source')}>
            {['record', 'upload'].map((source) => (
              <button
                key={source}
                type="button"
                disabled={busy}
                aria-pressed={voiceSource === source}
                onClick={() => {
                  setVoiceSource(source)
                  setRecording(null)
                  setError('')
                  setNotice('')
                }}
                className={
                  voiceSource === source
                    ? 'rounded-lg bg-primary px-4 py-3 text-white'
                    : 'rounded-lg border px-4 py-3'
                }
              >
                <T>{source === 'record' ? 'Record voice' : 'Upload audio'}</T>
              </button>
            ))}
          </div>
          {voiceSource === 'record' ? (
            <VoiceRecorder key={prompt} onChange={setRecording} disabled={busy} />
          ) : (
            <div className="space-y-3">
              <label className="block">
                <span className="font-medium">
                  <T>Choose an audio file</T>
                </span>
                <input
                  key={prompt}
                  type="file"
                  accept=".mp3,.wav,.m4a,.mp4,.webm,.ogg,audio/*"
                  disabled={busy}
                  onChange={chooseAudio}
                />
              </label>
              <p className="text-sm text-gray-600">
                <T>MP3, WAV, M4A, MP4, WebM or OGG. Maximum 3 MB.</T>
              </p>
              {uploadPreview && (
                <audio
                  key={uploadPreview}
                  controls
                  src={uploadPreview}
                  aria-label={t('Preview uploaded voice')}
                  className="w-full"
                />
              )}
            </div>
          )}
          <button
            onClick={savePrompt}
            disabled={!recording || busy}
            className="rounded-lg bg-primary px-4 py-3 text-white disabled:opacity-40"
          >
            <T>{busy ? 'Saving…' : 'Save Punjabi prompt'}</T>
          </button>
        </section>
      )}
      <section aria-label={t('Voice messages')} className="space-y-3">
        {loading && (
          <p role="status">
            <T>Loading voice enquiries…</T>
          </p>
        )}
        {!loading && rows.length === 0 && (
          <p className="rounded-xl border bg-white p-6">
            <T>No voice enquiries yet.</T>
          </p>
        )}
        {rows.map((row) => (
          <article key={row._id} className="space-y-3 rounded-xl border bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <a className="font-semibold underline" href={`tel:${row.phone}`}>
                {row.phone}
              </a>
              <span>{row.category}</span>
              <span className="rounded-full bg-green-50 px-3 py-1 text-sm">{row.status}</span>
              <time className="text-sm text-gray-500">
                {new Date(row.createdAt).toLocaleString()}
              </time>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => listen(row._id)} className="rounded-lg border px-4 py-2">
                <T>▶ Listen</T>
              </button>
              <button
                onClick={() => mark(row._id, row.status === 'New' ? 'Replied' : 'New')}
                className="rounded-lg border px-4 py-2"
              >
                <T>{row.status === 'New' ? 'Mark replied' : 'Reopen'}</T>
              </button>
            </div>
            {playing === row._id && (
              <audio
                key={audioUrl}
                controls
                src={audioUrl}
                className="w-full"
                aria-label={t('Farmer voice message')}
              />
            )}
          </article>
        ))}
      </section>
    </div>
  )
}
