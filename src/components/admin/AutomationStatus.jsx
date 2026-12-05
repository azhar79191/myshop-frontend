import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { T } from '../../i18n/Language'
export default function AutomationStatus() {
  const [status, setStatus] = useState(null)
  const [error, setError] = useState('')
  const load = () => {
    setError('')
    api
      .get('/notifications/automation', { _skipCache: true })
      .then((result) => setStatus(result.data.data))
      .catch(() => setError('Unable to load automation status.'))
  }
  useEffect(load, [])
  return (
    <section className="workflow-card space-y-3">
      <h2 className="text-xl font-bold">
        <T>Website automations</T>
      </h2>
      <p>
        <T>
          New enquiry alerts, daily low-stock alerts and overdue follow-up reminders use the
          connected notification service.
        </T>
      </p>
      <p>
        <T>WhatsApp automatic replies require a connected WhatsApp Business Platform account.</T>
      </p>
      {error && (
        <p role="alert">
          <T>{error}</T>
        </p>
      )}
      {status && (
        <>
          <p>
            <T>Notification service</T>:{' '}
            <T>{status.alertsConfigured ? 'Configured' : 'Not configured'}</T>
          </p>
          <p>
            <T>WhatsApp automatic replies</T>:{' '}
            <T>{status.whatsappConfigured ? 'Configured' : 'Not configured'}</T>
          </p>
          <p>
            <T>Automation deliveries</T>: {status.alerts.Delivered || 0} · <T>Pending</T>:{' '}
            {(status.alerts.Pending || 0) + (status.alerts.Delivering || 0)} · <T>Failed</T>:{' '}
            {status.alerts.Failed || 0}
          </p>
          <p>
            <T>WhatsApp replies sent</T>: {status.whatsapp.Delivered || 0} · <T>Failed</T>:{' '}
            {status.whatsapp.Failed || 0}
          </p>
        </>
      )}
      <button type="button" className="harvest-button" onClick={load}>
        <T>Refresh</T>
      </button>
    </section>
  )
}
