import AdminTable from './AdminTable'
import AdminLoading from './AdminLoading'
import { useCallback, useEffect, useState } from 'react'
import { T, useLanguage } from '../../i18n/Language'
import api from '../../api/axios'
import { FormFeedback } from '../ui/FormFeedback'
export default function NotificationDeliveries() {
  const { locale } = useLanguage()
  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.get('/notifications', {
        params: { page, limit: 10 },
        _skipCache: true,
      })
      setData(result.data)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setLoading(false)
    }
  }, [page])
  useEffect(() => {
    load()
  }, [load])
  const retry = async (id) => {
    setBusy(id)
    setError('')
    try {
      await api.post(`/notifications/${id}/retry`)
      await load()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy('')
    }
  }
  return (
    <details className="workflow-card">
      <summary className="font-bold cursor-pointer">
        <T>Inquiry notification deliveries</T>
      </summary>
      <p>
        <T>
          Delivery attempts are recorded and retried up to three times. Inquiries remain in the
          admin even if an external alert fails.
        </T>
      </p>
      <button type="button" onClick={load} disabled={loading}>
        <T>Refresh</T>
      </button>
      <FormFeedback>{error}</FormFeedback>
      {data && !data.configured && (
        <p>
          <T>External inquiry alerts are not configured.</T>
        </p>
      )}
      {loading ? (
        <AdminLoading />
      ) : (
        <>
          {!data?.data?.length && (
            <p>
              <T>No notification deliveries recorded.</T>
            </p>
          )}
          <AdminTable headers={['Notification delivery', 'Actions']}>
            {data?.data?.map((row) => (
              <tr key={row._id}>
                <td>
                  <div>
                    <strong>
                      <T>{{ contact: 'Contact', service: 'Services', quote: 'Quote' }[row.kind]}</T>
                      <span aria-hidden="true"> · </span>
                      <bdi>{row.reference}</bdi>
                    </strong>
                    <p>
                      <T>{row.status}</T>
                      <span aria-hidden="true"> · </span>
                      <T>Attempts</T>: {row.attempts}
                    </p>
                    {row.lastAttemptAt && (
                      <small>
                        {new Date(row.lastAttemptAt).toLocaleString(
                          locale === 'ur' ? 'ur-PK' : 'en-PK',
                        )}
                      </small>
                    )}
                    {row.lastError && (
                      <p>
                        <T>{row.lastError}</T>
                      </p>
                    )}
                  </div>
                </td>
                <td>
                  {['Failed', 'Disabled'].includes(row.status) && (
                    <button
                      type="button"
                      disabled={Boolean(busy) || !data.configured}
                      onClick={() => retry(row._id)}
                    >
                      <T>{busy === row._id ? 'Retrying...' : 'Retry notification'}</T>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </AdminTable>
          <nav className="workflow-pagination">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              <T>Previous</T>
            </button>
            <span>
              <T>Page </T>
              {page}
            </span>
            <button
              type="button"
              disabled={!data?.pagination?.hasNextPage}
              onClick={() => setPage((value) => value + 1)}
            >
              <T>Next</T>
            </button>
          </nav>
        </>
      )}
    </details>
  )
}
