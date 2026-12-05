import AdminTable from '../../../components/admin/AdminTable'
import AdminLoading from '../../../components/admin/AdminLoading'
import SearchableSelect from '../../../components/admin/SearchableSelect'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { T, LocalizedInput, useLanguage } from '../../../i18n/Language'
import api from '../../../api/axios'
import SEO from '../../../components/common/SEO'
import { FormFeedback } from '../../../components/ui/FormFeedback'
import { formatPrice, getWhatsAppLink } from '../../../utils/helpers'

const statuses = ['New', 'Quoted', 'Confirmed', 'Closed']
const localTime = (value) => {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
export function QuoteEditor({ quote, staff, onSave }) {
  const { locale, t } = useLanguage()
  const [draft, setDraft] = useState({
    status: quote.status,
    unitPrices: quote.items.map((item) => item.unitPrice ?? ''),
    deliveryCharge: quote.deliveryCharge ?? '',
    assignedTo: quote.assignedTo || '',
    followUpAt: localTime(quote.followUpAt),
    internalNotes: quote.internalNotes || '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const saveLock = useRef(false)
  const total =
    draft.unitPrices.every((value) => value !== '') && draft.deliveryCharge !== ''
      ? draft.unitPrices.reduce(
          (sum, value, index) =>
            sum + Math.round(Number(value) * 100) * quote.items[index].quantity,
          Math.round(Number(draft.deliveryCharge) * 100),
        ) / 100
      : null
  const save = async (event) => {
    event.preventDefault()
    if (saveLock.current) return
    saveLock.current = true
    setBusy(true)
    setError('')
    try {
      await onSave(quote._id, {
        ...draft,
        version: quote.__v,
        unitPrices: draft.unitPrices.map((value) => (value === '' ? null : Number(value))),
        deliveryCharge: draft.deliveryCharge === '' ? null : Number(draft.deliveryCharge),
        followUpAt: draft.followUpAt ? new Date(draft.followUpAt).toISOString() : null,
      })
    } catch (failure) {
      setError(failure.message)
    } finally {
      saveLock.current = false
      setBusy(false)
    }
  }
  const sharedText = [
    t('Product quote'),
    `${t('Reference:')} ${quote._id}`,
    ...quote.items.map(
      (item) =>
        `${item.name} — ${item.size} × ${item.quantity}: ${formatPrice(item.unitPrice, locale)}`,
    ),
    `${t('Delivery or collection charge')}: ${formatPrice(quote.deliveryCharge, locale)}`,
    `${t('Total')}: ${formatPrice(quote.total, locale)}`,
  ].join('\n')
  const overdue =
    quote.status !== 'Closed' && quote.followUpAt && new Date(quote.followUpAt) < new Date()
  return (
    <article className={`workflow-card ${overdue ? 'lead-overdue' : ''}`}>
      <header className="quote-admin-heading">
        <div>
          <h2>
            <T>{quote.name}</T>
          </h2>
          <p>
            <a href={`tel:${quote.phone}`}>
              <bdi dir="ltr">{quote.phone}</bdi>
            </a>
          </p>
          <small>
            <T>Reference: </T>
            <bdi>{quote._id}</bdi>
          </small>
        </div>
        <strong className="quote-status">
          <T>{quote.status}</T>
        </strong>
      </header>
      <p>
        <T>
          {
            {
              collection: 'Shop collection',
              delivery: 'Delivery',
              undecided: 'Confirm with our team',
            }[quote.fulfillment]
          }
        </T>
        {quote.location && (
          <>
            {' '}
            · <bdi dir="auto">{quote.location}</bdi>
          </>
        )}
      </p>
      {overdue && (
        <p className="overdue-label">
          <T>Follow-up overdue</T>
        </p>
      )}
      <form onSubmit={save} aria-busy={busy}>
        <fieldset disabled={busy} className="workflow-form">
          <div className="quote-lines">
            {quote.items.map((item, index) => (
              <div className="quote-admin-line" key={`${item.productId}:${item.size}`}>
                <div>
                  <strong>
                    <T>{item.name}</T>
                  </strong>
                  <p>
                    <bdi>{item.size}</bdi>
                    <span aria-hidden="true"> × </span>
                    {item.quantity}
                  </p>
                </div>
                <label>
                  <T>Agreed unit price (PKR)</T>
                  <LocalizedInput
                    placeholder="e.g., 1250.00"
                    type="number"
                    min="0"
                    max="10000000"
                    step="0.01"
                    inputMode="decimal"
                    value={draft.unitPrices[index]}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        unitPrices: draft.unitPrices.map((price, i) =>
                          i === index ? event.target.value : price,
                        ),
                      })
                    }
                  />
                </label>
              </div>
            ))}
          </div>
          <div className="workflow-grid">
            <label>
              <T>Delivery or collection charge</T>
              <LocalizedInput
                placeholder="e.g., 0.00 for free collection"
                type="number"
                min="0"
                max="10000000"
                step="0.01"
                inputMode="decimal"
                value={draft.deliveryCharge}
                onChange={(event) => setDraft({ ...draft, deliveryCharge: event.target.value })}
              />
            </label>
            <label>
              <T>Status</T>
              <SearchableSelect
                value={draft.status}
                onChange={(event) => setDraft({ ...draft, status: event.target.value })}
              >
                {statuses.map((status) => (
                  <option value={status} key={status}>
                    <T>{status}</T>
                  </option>
                ))}
              </SearchableSelect>
            </label>
            <label>
              <T>Assigned staff</T>
              <SearchableSelect
                value={draft.assignedTo}
                onChange={(event) => setDraft({ ...draft, assignedTo: event.target.value })}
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
                  <option value={person._id} key={person._id}>
                    {person.fullName || person.username}
                  </option>
                ))}
              </SearchableSelect>
            </label>
            <label>
              <T>Follow up at (your local time)</T>
              <LocalizedInput
                type="datetime-local"
                value={draft.followUpAt}
                onChange={(event) => setDraft({ ...draft, followUpAt: event.target.value })}
              />
            </label>
          </div>
          <label>
            <T>Internal notes</T>
            <textarea
              placeholder="Add follow-up details or notes for your team (optional)"
              maxLength={5000}
              rows={3}
              value={draft.internalNotes}
              onChange={(event) => setDraft({ ...draft, internalNotes: event.target.value })}
            />
          </label>
          <p>
            <T>Total</T>:{' '}
            <strong>{total === null ? <T>Awaiting prices</T> : formatPrice(total, locale)}</strong>
          </p>
          <p className="text-sm">
            <T>
              Enter all pack prices and a charge, including zero where applicable, before marking a
              quote as Quoted or Confirmed.
            </T>
          </p>
          <FormFeedback>{error}</FormFeedback>
          <button type="submit" className="admin-action" disabled={busy}>
            <T>{busy ? 'Saving…' : 'Save quote'}</T>
          </button>
        </fieldset>
      </form>
      {['Quoted', 'Confirmed'].includes(quote.status) && quote.total !== null && (
        <a
          className="quote-share"
          href={getWhatsAppLink(quote.phone, sharedText)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <T>Share saved quote on WhatsApp</T>
        </a>
      )}
      <details className="mt-4">
        <summary>
          <T>Quote activity history</T>
        </summary>
        <ul>
          {(quote.history || []).map((entry, index) => (
            <li key={index}>
              <T>{entry.status}</T>
              <span aria-hidden="true"> · </span>
              {new Date(entry.at).toLocaleString(locale === 'ur' ? 'ur-PK' : 'en-PK')}
              {entry.actorName && <span> · {entry.actorName}</span>}
              {entry.changes?.length > 0 && (
                <ul>
                  {entry.changes.map((change, i) => (
                    <li key={i}>
                      <strong>
                        {change.field === 'unitPrice' ? (
                          `${change.productName} — ${change.pack}`
                        ) : (
                          <T>
                            {change.field === 'deliveryCharge'
                              ? 'Delivery or collection charge'
                              : 'Total'}
                          </T>
                        )}
                      </strong>
                      :{' '}
                      {change.before === null ? (
                        <T>Awaiting prices</T>
                      ) : (
                        formatPrice(change.before, locale)
                      )}{' '}
                      <span aria-hidden="true">→</span>{' '}
                      {change.after === null ? (
                        <T>Awaiting prices</T>
                      ) : (
                        formatPrice(change.after, locale)
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </details>
    </article>
  )
}
export default function QuoteList() {
  const [params, setParams] = useSearchParams()
  const [response, setResponse] = useState(null)
  const [staff, setStaff] = useState([])
  const [staffError, setStaffError] = useState('')
  const [staffLoading, setStaffLoading] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reference, setReference] = useState(params.get('reference') || '')
  const request = useRef(0)
  const rawPage = Number(params.get('page'))
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1
  const status = params.get('status') || ''
  const overdue = params.get('overdue') === 'true'
  const referenceFilter = params.get('reference') || ''
  const load = useCallback(async () => {
    const id = ++request.current
    setLoading(true)
    setError('')
    try {
      const result = await api.get('/quotes', {
        params: { page, status, overdue: String(overdue), reference: referenceFilter },
        _skipCache: true,
      })
      if (id === request.current) setResponse(result.data)
    } catch (failure) {
      if (id === request.current) setError(failure.message)
    } finally {
      if (id === request.current) setLoading(false)
    }
  }, [page, status, overdue, referenceFilter])
  const invalidateRequests = useCallback(() => {
    request.current++
  }, [])
  useEffect(() => {
    load()
    return invalidateRequests
  }, [load, invalidateRequests])
  const loadStaff = useCallback(async () => {
    setStaffLoading(true)
    setStaffError('')
    try {
      const result = await api.get('/auth/staff', { _skipCache: true })
      setStaff(result.data.data)
    } catch (failure) {
      setStaffError(failure.message || 'Staff list unavailable. Retry loading staff.')
    } finally {
      setStaffLoading(false)
    }
  }, [])
  useEffect(() => {
    loadStaff()
  }, [loadStaff])
  useEffect(() => {
    setReference(referenceFilter)
  }, [referenceFilter])
  const filter = (changes) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      next.delete('page')
      for (const [key, value] of Object.entries(changes))
        value ? next.set(key, value) : next.delete(key)
      return next
    })
  return (
    <div className="workflow-stack quote-admin">
      <SEO title="Product quotes" noIndex />
      <header>
        <h1 className="text-3xl font-bold">
          <T>Product quotes</T>
        </h1>
        <p>
          <T>Review requests, agree prices and track each quote through to closure.</T>
        </p>
        <p>
          <T>Earlier quote requests remain in Contacts.</T>
        </p>
      </header>
      <section className="workflow-card workflow-form admin-filter-panel">
        <div className="workflow-grid">
          <label>
            <T>Status</T>
            <SearchableSelect
              value={status}
              onChange={(event) => filter({ status: event.target.value })}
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
          <label className="workflow-check admin-overdue-filter">
            <input
              type="checkbox"
              checked={overdue}
              onChange={(event) => filter({ overdue: event.target.checked ? 'true' : '' })}
            />
            <T>Overdue follow-ups only</T>
          </label>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            filter({ reference: reference.trim() })
          }}
          className="quote-reference-search"
        >
          <label>
            <T>Quote reference</T>
            <LocalizedInput
              placeholder="Search by quote reference..."
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              maxLength="24"
              pattern="[a-fA-F0-9]{24}"
            />
          </label>
          <button type="submit">
            <T>Search</T>
          </button>
          <button
            type="button"
            onClick={() => {
              setReference('')
              filter({ reference: '' })
            }}
          >
            <T>Clear search</T>
          </button>
        </form>
        <button type="button" className="admin-refresh-action" onClick={load} disabled={loading}>
          <T>Refresh</T>
        </button>
      </section>
      {staffLoading && (
        <p role="status">
          <T>Loading staff...</T>
        </p>
      )}
      {staffError && (
        <div className="workflow-card">
          <FormFeedback>{staffError}</FormFeedback>
          <button type="button" onClick={loadStaff}>
            <T>Retry loading staff</T>
          </button>
        </div>
      )}
      <FormFeedback>{error}</FormFeedback>
      {loading ? (
        <AdminLoading />
      ) : (
        <>
          <AdminTable headers={['Customer / Status', 'Details and actions']}>
            {response?.data?.map((quote) => (
              <tr key={quote._id}>
                <td>
                  <T>{quote.name}</T>
                  <p>
                    <T>{quote.status}</T>
                  </p>
                </td>
                <td>
                  <details className="admin-row-details">
                    <summary>
                      <T>View details and actions</T>
                    </summary>
                    <div className="admin-row-editor">
                      <QuoteEditor
                        quote={quote}
                        staff={staff}
                        key={`${quote._id}:${quote.__v}`}
                        onSave={async (id, body) => {
                          const saved = await api.put(`/quotes/${id}`, body)
                          setResponse((previous) => ({
                            ...previous,
                            data: previous.data.map((row) =>
                              row._id === id ? saved.data.data : row,
                            ),
                          }))
                        }}
                      />
                    </div>
                  </details>
                </td>
              </tr>
            ))}
          </AdminTable>
          <nav className="workflow-pagination">
            <button
              disabled={page <= 1}
              onClick={() => setParams({ ...Object.fromEntries(params), page: page - 1 })}
            >
              <T>Previous</T>
            </button>
            <span>
              <T>Page </T>
              {page}
            </span>
            <button
              disabled={!response?.pagination?.hasNextPage}
              onClick={() => setParams({ ...Object.fromEntries(params), page: page + 1 })}
            >
              <T>Next</T>
            </button>
          </nav>
        </>
      )}
    </div>
  )
}
