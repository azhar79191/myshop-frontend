import { T, useLanguage } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import { Mic, Square, RotateCcw } from 'lucide-react'
export default function VoiceRecorder({ onChange, disabled = false }) {
  const { t } = useLanguage()
  const recorder = useRef(null),
    stream = useRef(null),
    timer = useRef(null),
    alive = useRef(true)
  const [recording, setRecording] = useState(false),
    [url, setUrl] = useState(''),
    [error, setError] = useState(''),
    [requesting, setRequesting] = useState(false)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      clearTimeout(timer.current)
      if (recorder.current?.state === 'recording') recorder.current.stop()
      stream.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  const stop = () => {
    clearTimeout(timer.current)
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }
  const start = async () => {
    if (requesting) return
    setRequesting(true)
    setError('')
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error('Recording needs HTTPS and a supported browser. Please call us instead.')
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) {
        stream.current.getTracks().forEach((t) => t.stop())
        return
      }
      const mimeType = ['audio/webm', 'audio/mp4', 'audio/ogg'].find((type) =>
        MediaRecorder.isTypeSupported(type),
      )
      if (!mimeType)
        throw Error('This browser cannot record a supported audio format. Please call us.')
      const media = new MediaRecorder(stream.current, { mimeType, audioBitsPerSecond: 64000 })
      recorder.current = media
      const chunks = []
      media.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      media.onstop = () => {
        stream.current?.getTracks().forEach((t) => t.stop())
        if (!alive.current) return
        setRecording(false)
        const blob = new Blob(chunks, { type: mimeType })
        if (!blob.size || blob.size > 3 * 1024 * 1024) {
          setError('Please record again. Maximum size is 3 MB.')
          return
        }
        setUrl(URL.createObjectURL(blob))
        onChange(blob)
      }
      setUrl('')
      onChange(null)
      media.start()
      setRecording(true)
      timer.current = setTimeout(stop, 60000)
    } catch (failure) {
      stream.current?.getTracks().forEach((t) => t.stop())
      setError(failure.message)
    } finally {
      if (alive.current) setRequesting(false)
    }
  }
  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={disabled || requesting}
        onClick={recording ? stop : start}
        className={`flex min-h-16 w-full items-center justify-center gap-3 rounded-xl px-4 py-4 text-lg font-bold text-white disabled:opacity-50 ${recording ? 'bg-red-700' : 'bg-primary'}`}
      >
        {recording ? <Square /> : url ? <RotateCcw /> : <Mic />}
        <span>
          <T>{recording ? 'روکو · Stop' : url ? 'دوبارہ · Record again' : 'بولو · Record'}</T>
        </span>
      </button>
      {recording && (
        <p role="status" className="text-sm text-red-700">
          <T>● Recording — maximum 60 seconds</T>
        </p>
      )}
      {url && (
        <audio controls src={url} className="w-full" aria-label={t('Listen to your recording')} />
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {t(error)}
        </p>
      )}
    </div>
  )
}
