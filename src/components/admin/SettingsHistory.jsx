import AdminLoading from './AdminLoading'
import { T, useLanguage } from '../../i18n/Language'
import { useEffect, useState } from 'react'
import { Clock3 } from 'lucide-react'
import apiClient from '../../api/axios'

const SettingsHistory = ({ revision }) => {
  const { locale } = useLanguage()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let current = true
    setLoading(true)
    setError(null)
    apiClient
      .get('/site-settings/history', { _skipCache: true })
      .then((response) => {
        if (current) setEntries(response.data.data)
      })
      .catch((failure) => {
        if (current) setError(failure.message)
      })
      .finally(() => {
        if (current) setLoading(false)
      })
    return () => {
      current = false
    }
  }, [revision, retry])

  const formatDate = (value) =>
    new Date(value).toLocaleString(locale === 'ur' ? 'ur-PK' : 'en-PK', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  return (
    <details className="rounded-xl border border-primary-700 bg-white px-5 py-4 text-sm text-primary">
      <summary className="cursor-pointer font-medium focus-visible:outline-gold">
        <Clock3 size={15} className="mr-2 inline" aria-hidden="true" />
        <T>
          {loading
            ? 'Loading save history…'
            : error
              ? 'Save history unavailable'
              : entries.length
                ? `Last saved ${formatDate(entries[0].savedAt)} by ${entries[0].name}`
                : 'No save history yet'}
        </T>
      </summary>
      <div className="mt-4 border-t border-primary-700 pt-4">
        {loading ? (
          <AdminLoading />
        ) : error ? (
          <div role="alert">
            <p>
              <T>{error}</T>
            </p>
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-2 underline"
            >
              <T>Try again</T>
            </button>
          </div>
        ) : entries.length ? (
          <ol className="space-y-3">
            {entries.map((entry, index) => (
              <li
                key={`${entry.savedAt}-${index}`}
                className="flex flex-wrap justify-between gap-2"
              >
                <span>
                  <span className="font-semibold">
                    <T>{entry.name}</T>
                  </span>{' '}
                  <T>{entry.action === 'logo' ? 'updated the logo' : 'saved site settings'}</T>
                </span>
                <time dateTime={entry.savedAt} className="text-primary-300">
                  {formatDate(entry.savedAt)}
                </time>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-primary-300">
            <T>New saves will appear here. Up to 20 recent saves are kept.</T>
          </p>
        )}
      </div>
    </details>
  )
}

export default SettingsHistory
