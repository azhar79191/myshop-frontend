import AdminTable from './AdminTable'
import AdminLoading from './AdminLoading'
import SearchableSelect from './SearchableSelect'
import { Localized } from '../../i18n/Language'
import { T, useLanguage } from '../../i18n/Language'
import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../../api/axios'
import '../../styles/workflows.css'
const localDateTime = (value) => {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
function LeadEditor({ lead, staff, statuses, save, remove }) {
  const { locale } = useLanguage()
  const [draft, setDraft] = useState({
    status: lead.status,
    assignedTo: lead.assignedTo || '',
    followUpAt: localDateTime(lead.followUpAt),
    internalNotes: lead.internalNotes || '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const terminal = ['Replied', 'Archived', 'Completed', 'Cancelled'].includes(lead.status)
  const overdue = !terminal && lead.followUpAt && new Date(lead.followUpAt) < new Date()
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await save(lead._id, {
        ...draft,
        followUpAt: draft.followUpAt ? new Date(draft.followUpAt).toISOString() : null,
      })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <article className={`workflow-card ${overdue ? 'lead-overdue' : ''}`}>
      <header>
        <h2>
          <T>{lead.serviceType || lead.subject}</T>
        </h2>
        <p>
          <T>{lead.name}</T> ·{' '}
          <a href={`tel:${(lead.phone || '').replace(/[^+0-9]/g, '')}`}>
            <T>{lead.phone}</T>
          </a>
          {lead.email && (
            <>
              {' '}
              ·{' '}
              <a href={`mailto:${lead.email}`}>
                <T>{lead.email}</T>
              </a>
            </>
          )}
        </p>
        <small>
          <T>Reference: </T>
          <T>{lead._id}</T> ·{' '}
          {new Date(lead.createdAt).toLocaleString(locale === 'ur' ? 'ur-PK' : 'en-PK')}
        </small>
        {overdue && (
          <strong className="overdue-label">
            <T>Follow-up overdue</T>
          </strong>
        )}
      </header>
      <p className="whitespace-pre-wrap">
        <T>{lead.message}</T>
      </p>
      <dl className="booking-details">
        {[
          ['Village / location', lead.village],
          ['Crop', lead.crop],
          ['Acres', lead.acreage],
          [
            'Preferred date',
            lead.preferredDate &&
              new Date(lead.preferredDate).toLocaleDateString(locale === 'ur' ? 'ur-PK' : 'en-PK'),
          ],
        ]
          .filter(([, v]) => v !== undefined && v !== '')
          .map(([label, value]) => (
            <div key={label}>
              <dt>
                <T>{label}</T>
              </dt>
              <dd>
                <T>{value}</T>
              </dd>
            </div>
          ))}
      </dl>
      {lead.fieldPhotos?.length > 0 && (
        <div className="field-photos">
          {lead.fieldPhotos.map((src) => (
            <a key={src} href={src} target="_blank" rel="noopener noreferrer">
              <Localized as="img" src={src} alt="Customer field" loading="lazy" />
            </a>
          ))}
        </div>
      )}
      <form className="workflow-form" onSubmit={submit}>
        <div className="workflow-grid">
          <label>
            <T>Status</T>
            <SearchableSelect
              value={draft.status}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  status: e.target.value,
                })
              }
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  <T>{status}</T>
                </option>
              ))}
            </SearchableSelect>
          </label>
          <label>
            <T>Assigned staff</T>
            <SearchableSelect
              value={draft.assignedTo}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  assignedTo: e.target.value,
                })
              }
            >
              <option value="">
                <T>Unassigned</T>
              </option>
              {draft.assignedTo && !staff.some((person) => person._id === draft.assignedTo) && (
                <option value={draft.assignedTo}>
                  <T>Inactive staff member (reassign)</T>
                </option>
              )}
              {staff.map((person) => (
                <option key={person._id} value={person._id}>
                  <T>{person.fullName}</T>
                </option>
              ))}
            </SearchableSelect>
          </label>
          <label>
            <T>Follow up at (your local time)</T>
            <input
              type="datetime-local"
              value={draft.followUpAt}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  followUpAt: e.target.value,
                })
              }
            />
          </label>
        </div>
        <label>
          <T>Internal notes</T>
          <textarea
            placeholder="Add follow-up details or notes for your team (optional)"
            rows="3"
            maxLength="5000"
            value={draft.internalNotes}
            onChange={(e) =>
              setDraft({
                ...draft,
                internalNotes: e.target.value,
              })
            }
          />
        </label>
        {error && (
          <p role="alert">
            <T>{error}</T>
          </p>
        )}
        <div className="flex gap-4">
          <button className="harvest-button" disabled={busy}>
            <T>Save follow-up</T>
          </button>
          {deleting ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  try {
                    await remove(lead._id)
                  } catch (failure) {
                    setError(failure.message)
                    setBusy(false)
                  }
                }}
              >
                <T>Confirm delete</T>
              </button>
              <button type="button" onClick={() => setDeleting(false)}>
                <T>Cancel</T>
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setDeleting(true)}>
              <T>Delete</T>
            </button>
          )}
        </div>
      </form>
    </article>
  )
}
export default function LeadQueue({ kind }) {
  const service = kind === 'service'
  const endpoint = service ? '/service-requests' : '/contact'
  const statuses = service
    ? ['New', 'In Progress', 'Completed', 'Cancelled']
    : ['New', 'Read', 'Replied', 'Archived']
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const status = params.get('status') || ''
  const overdue = params.get('overdue') === 'true'
  const [response, setResponse] = useState(null)
  const [staff, setStaff] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.get(endpoint, {
        params: {
          page,
          limit: 20,
          status,
          overdue,
        },
        _skipCache: true,
      })
      setResponse(result.data)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setLoading(false)
    }
  }, [endpoint, page, status, overdue])
  useEffect(() => {
    load()
  }, [load])
  useEffect(() => {
    api
      .get('/auth/staff')
      .then((result) => setStaff(result.data.data))
      .catch((failure) => setError(failure.message))
  }, [])
  const filter = (changes) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      next.delete('page')
      Object.entries(changes).forEach(([key, value]) =>
        value ? next.set(key, value) : next.delete(key),
      )
      return next
    })
  return (
    <div className="workflow-stack">
      <h1 className="text-3xl font-bold">
        <T>{service ? 'Service Requests' : 'Contact messages'}</T>
      </h1>
      <div className="workflow-card workflow-form admin-filter-panel">
        <div className="workflow-grid">
          <label>
            <T>Status</T>
            <SearchableSelect
              value={status}
              onChange={(e) =>
                filter({
                  status: e.target.value,
                })
              }
            >
              <option value="">
                <T>All statuses</T>
              </option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  <T>{value}</T>
                </option>
              ))}
            </SearchableSelect>
          </label>
          <label className="workflow-check">
            <input
              type="checkbox"
              checked={overdue}
              onChange={(e) =>
                filter({
                  overdue: e.target.checked ? 'true' : '',
                })
              }
            />
            <T>Overdue follow-ups only</T>
          </label>
          <button onClick={load}>
            <T>Refresh</T>
          </button>
        </div>
      </div>
      {error && (
        <p role="alert">
          <T>{error}</T>
        </p>
      )}
      {loading ? (
        <AdminLoading />
      ) : (
        <>
          <AdminTable headers={['Customer / Status', 'Details and actions']}>
            {response?.data?.map((lead) => (
              <tr key={lead._id}>
                <td>
                  <T>{lead.name}</T>
                  <p>
                    <T>{lead.status}</T>
                  </p>
                </td>
                <td>
                  <details className="admin-row-details">
                    <summary>
                      <T>View details and actions</T>
                    </summary>
                    <div className="admin-row-editor">
                      <LeadEditor
                        key={`${lead._id}:${lead.updatedAt}`}
                        lead={lead}
                        staff={staff}
                        statuses={statuses}
                        save={async (id, body) => {
                          await api.put(`${endpoint}/${id}`, body)
                          await load()
                        }}
                        remove={async (id) => {
                          await api.delete(`${endpoint}/${id}`)
                          await load()
                        }}
                      />
                    </div>
                  </details>
                </td>
              </tr>
            ))}
          </AdminTable>
          <Localized as="nav" className="workflow-pagination" aria-label="Request pages">
            <button
              disabled={page <= 1}
              onClick={() =>
                setParams({
                  ...Object.fromEntries(params),
                  page: page - 1,
                })
              }
            >
              <T>Previous</T>
            </button>
            <span>
              <T>Page </T>
              <T>{page}</T> · <T>{response?.pagination?.totalItems || 0}</T>
              <T> results</T>
            </span>
            <button
              disabled={!response?.pagination?.hasNextPage}
              onClick={() =>
                setParams({
                  ...Object.fromEntries(params),
                  page: page + 1,
                })
              }
            >
              <T>Next</T>
            </button>
          </Localized>
        </>
      )}
    </div>
  )
}
