import { T } from '../../i18n/Language'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/common/SEO'
import api from '../../api/axios'
import AuthLayout from './AuthLayout'
import { KeyRound, CheckCircle2 } from 'lucide-react'
export default function Recovery({ reset = false }) {
  const [token] = useState(() => {
    const value = window.location.hash.slice(1)
    if (value) history.replaceState(null, '', window.location.pathname)
    return value
  })
  const [value, setValue] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    if (reset && value !== confirm) {
      setMessage('Passwords do not match')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const response = await api.post(
        `/auth/${reset ? 'reset-password' : 'forgot-password'}`,
        reset ? { token, password: value } : { email: value },
      )
      setMessage(response.data.message)
      setDone(true)
    } catch (failure) {
      setMessage(failure.response?.data?.message || failure.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <AuthLayout>
      <SEO title={reset ? 'Reset password' : 'Recover password'} noIndex />
      <form className="auth-form auth-recovery" aria-busy={busy} onSubmit={submit}>
        <div className="auth-heading">
          <span className="auth-step">
            {done ? <CheckCircle2 aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
          </span>
          <h1>
            <T>{reset ? 'Reset password' : 'Recover password'}</T>
          </h1>
        </div>
        {message && (
          <p className="auth-message" role="status" aria-live="polite">
            <T>{message}</T>
          </p>
        )}
        {!done && (
          <>
            <label>
              <T>{reset ? 'New password' : 'Account email'}</T>
              <input
                placeholder={
                  reset ? 'Create a password (12–72 characters)' : 'e.g., name@example.com'
                }
                dir="auto"
                name={reset ? 'password' : 'email'}
                required
                type={reset ? 'password' : 'email'}
                minLength={reset ? 12 : undefined}
                maxLength={reset ? 72 : 254}
                autoComplete={reset ? 'new-password' : 'email'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </label>
            {reset && (
              <label>
                <T>Confirm password</T>
                <input
                  placeholder="Re-enter your new password"
                  dir="auto"
                  name="confirmPassword"
                  required
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </label>
            )}
            <button type="submit" disabled={busy}>
              <T>{busy ? 'Submitting...' : reset ? 'Reset password' : 'Send recovery email'}</T>
            </button>
          </>
        )}
        <Link className="login-inline-recovery" to="/admin/login">
          <T>Back to login</T>
        </Link>
      </form>
    </AuthLayout>
  )
}
