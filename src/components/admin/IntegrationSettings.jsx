import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { T, useLanguage } from '../../i18n/Language'

const groups = {
  notifications: 'Notifications',
  whatsapp: 'WhatsApp Business Platform',
  uploads: 'Image storage',
  recovery: 'Password recovery email',
}
export default function IntegrationSettings({ onDirty, active }) {
  const { t, locale } = useLanguage()
  const [data, setData] = useState(null)
  const [draft, setDraft] = useState({})
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const dirty = Object.keys(draft).length > 0
  useEffect(() => {
    onDirty(dirty)
  }, [dirty, onDirty])
  const load = async () => {
    setBusy(true)
    setError('')
    try {
      const response = await api.get('/integrations', { _skipCache: true })
      if (!Array.isArray(response.data.data?.fields))
        throw new Error(t('Could not load integration settings.'))
      setData(response.data.data)
    } catch (failure) {
      setError(
        failure.response?.status === 403
          ? t('Only superadmins can manage service credentials.')
          : failure.message,
      )
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    if (active && !data) void load()
  }, [active]) // eslint-disable-line react-hooks/exhaustive-deps
  const changeMode = (key, mode) =>
    setDraft((previous) => {
      const next = { ...previous }
      if (mode === 'keep') delete next[key]
      else next[key] = { mode, value: '' }
      return next
    })
  const save = async () => {
    if (busy || !dirty) return
    if (!password) {
      setError(t('Confirm your current password'))
      return
    }
    if (Object.values(draft).some((field) => field.mode === 'replace' && !field.value.trim())) {
      setError(t('Enter a value for each replacement field.'))
      return
    }
    setBusy(true)
    setError('')
    setMessage('')
    const changes = Object.fromEntries(
      Object.entries(draft).map(([key, field]) => [
        key,
        field.mode === 'hosting' ? null : field.mode === 'disabled' ? '' : field.value,
      ]),
    )
    try {
      const response = await api.put('/integrations', {
        revision: data.revision,
        currentPassword: password,
        changes,
      })
      setData(response.data.data)
      setDraft({})
      setMessage(t('Integration settings saved'))
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPassword('')
      setBusy(false)
    }
  }
  return (
    <section
      data-integration-credentials
      className="space-y-5"
      onKeyDown={(event) => {
        if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
          event.preventDefault()
          void save()
        }
      }}
    >
      <div className="workflow-card space-y-2">
        <h3 className="text-xl font-bold">
          <T>Private service credentials</T>
        </h3>
        <p>
          <T>
            Saved secrets are encrypted and cannot be displayed again. Leave a field unchanged to
            keep its current value.
          </T>
        </p>
        <p>
          <T>Only superadmins can save credentials, with their current password.</T>
        </p>
        <button type="button" className="admin-action" disabled={busy || dirty} onClick={load}>
          <T>Reload integration settings</T>
        </button>
      </div>
      {error && (
        <p className="text-red-700" role="alert">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {data && !data.encryptionReady && (
        <p role="status">
          <T>Set CONFIG_ENCRYPTION_KEY in backend hosting before saving credentials</T>
        </p>
      )}
      {data && (
        <fieldset disabled={busy || !data.encryptionReady} className="min-w-0 space-y-5">
          {[...new Set(data.fields.map((field) => field.group))].map((group) => (
            <section key={group} className="workflow-card space-y-4">
              <h3 className="text-lg font-bold">
                <T>{groups[group] || group}</T>
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {data.fields
                  .filter((field) => field.group === group)
                  .map((field) => (
                    <div key={field.key} className="min-w-0 space-y-2">
                      <label
                        htmlFor={`integration-mode-${field.key}`}
                        className="block font-medium"
                      >
                        <T>{field.label}</T>
                      </label>
                      <p className="text-sm">
                        <T>{field.configured ? 'Configured' : 'Not configured'}</T> ·{' '}
                        <T>
                          {
                            {
                              saved: 'Saved in admin',
                              hosting: 'Hosting settings',
                              unset: 'Not configured',
                              disabled: 'Disabled',
                            }[field.source]
                          }
                        </T>
                      </p>
                      <select
                        id={`integration-mode-${field.key}`}
                        className="admin-input w-full"
                        value={draft[field.key]?.mode || 'keep'}
                        onChange={(event) => changeMode(field.key, event.target.value)}
                      >
                        <option value="keep">{t('Keep current value')}</option>
                        <option value="replace">{t('Set a new value')}</option>
                        <option value="disabled">{t('Disable this value')}</option>
                        <option value="hosting">{t('Use hosting value')}</option>
                      </select>
                      {draft[field.key]?.mode === 'replace' && (
                        <input
                          className="admin-input w-full"
                          aria-label={t(field.label)}
                          type={field.secret ? 'password' : 'text'}
                          autoComplete="off"
                          spellCheck={false}
                          maxLength={field.max}
                          value={draft[field.key].value}
                          onChange={(event) =>
                            setDraft((previous) => ({
                              ...previous,
                              [field.key]: { mode: 'replace', value: event.target.value },
                            }))
                          }
                        />
                      )}
                      {!field.secret && field.value && !draft[field.key] && (
                        <p className="break-all text-sm" dir="ltr">
                          {field.value}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            </section>
          ))}
          <div className="workflow-card space-y-3">
            <label className="block">
              <span className="block font-medium">
                <T>Confirm your current password</T>
              </span>
              <input
                type="password"
                className="admin-input mt-2 w-full"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="harvest-button"
                disabled={!dirty || busy}
                onClick={save}
              >
                <T>{busy ? 'Saving…' : 'Save private integrations'}</T>
              </button>
              <button
                type="button"
                className="admin-action"
                disabled={!dirty || busy}
                onClick={() => {
                  setDraft({})
                  setPassword('')
                }}
              >
                <T>Discard changes</T>
              </button>
            </div>
          </div>
        </fieldset>
      )}
      {!!data?.history?.length && (
        <details className="workflow-card">
          <summary>
            <T>Integration change history</T>
          </summary>
          {data.history
            .slice()
            .reverse()
            .map((entry, index) => (
              <p key={index} className="break-words text-sm">
                {new Date(entry.savedAt).toLocaleString(locale === 'ur' ? 'ur-PK' : 'en-PK')} ·{' '}
                {entry.fields
                  .map((key) => t(data.fields.find((field) => field.key === key)?.label || key))
                  .join(', ')}
              </p>
            ))}
        </details>
      )}
    </section>
  )
}
