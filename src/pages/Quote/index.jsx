import { imageAtWidth } from '../../utils/responsiveImages'
import { useRef, useState } from 'react'
import { ClipboardList, Package, Trash2 } from 'lucide-react'
import { T, Localized, LocalizedInput } from '../../i18n/Language'
import { Link } from '../../routing/localizedRouter'
import { useQuote } from '../../contexts/QuoteContext'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { getWhatsAppLink } from '../../utils/helpers'
import {
  canonicalQuotePayload,
  pendingQuoteAttempt,
  clearPendingQuote,
} from '../../utils/pendingQuote'
import { quoteMessage } from '../../utils/quoteBasket'
import { isValidPhone } from '../../utils/validations'
import { useLanguage } from '../../i18n/Language'
import { FormFeedback } from '../../components/ui/FormFeedback'
import api from '../../api/axios'
import OrderingInfo from '../../components/common/OrderingInfo'
import { trackJourney } from '../../utils/journeyAnalytics'
import SEO from '../../components/common/SEO'
import './quote.css'

export default function Quote() {
  const { items, update } = useQuote()
  const { contact, responseMessage } = useSiteSettings()
  const { locale } = useLanguage()
  const [form, setForm] = useState({ name: '', phone: '', fulfillment: 'undecided', location: '' })
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submitting = useRef(false)
  const attempt = useRef(null)
  const change = (next) => {
    if (submitting.current) return
    update(next)
    setResult(null)
    setError('')
  }
  const submit = async (event) => {
    event.preventDefault()
    if (submitting.current || !items.length) return
    if (!isValidPhone(form.phone)) {
      setError('Please enter a valid Pakistani phone number')
      return
    }
    submitting.current = true
    setBusy(true)
    setError('')
    const customer = { name: form.name.trim(), phone: form.phone.trim() }
    try {
      const payload = canonicalQuotePayload({
        ...customer,
        fulfillment: form.fulfillment,
        location: form.fulfillment === 'delivery' ? form.location.trim() : '',
        items: items.map(({ productId, size, quantity }) => ({ productId, size, quantity })),
      })
      attempt.current = await pendingQuoteAttempt(payload, { previous: attempt.current })
      const response = await api.post('/quotes', {
        ...payload,
        requestId: attempt.current.requestId,
      })
      const message = quoteMessage(items)
      trackJourney('quote_submit', { item_count: items.length, locale, placement: 'quote' })
      setResult({
        reference: response.data.data.reference,
        message: `${message}\nName: ${customer.name}\nReference: ${response.data.data.reference}`,
      })
    } catch (failure) {
      setError(failure.message)
      trackJourney('quote_submit_error', { placement: 'quote', locale })
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }
  return (
    <div className="container-premium workflow-page quote-page">
      <SEO title="Request a product quote" />
      <p className="site-eyebrow">
        <ClipboardList size={18} />
        <T>Quote</T>
      </p>
      <h1>
        <T>Your quote basket</T>
      </h1>
      <p>
        <T>Select products and quantities. Our team will confirm pricing and availability.</T>
      </p>
      {!items.length ? (
        <div className="site-empty-state workflow-card">
          <Package size={40} />
          <h2>
            <T>Your basket is empty.</T>
          </h2>
          <Link className="harvest-button" to="/products">
            <T>Explore our products</T>
          </Link>
        </div>
      ) : (
        <div className="quote-layout">
          <section aria-busy={busy} className="quote-items-section">
            <div className="quote-items-heading">
              <h2>
                <T>Selected products</T>
              </h2>
              <p>
                <T>Adjust quantities or add more products before requesting your quote.</T>
              </p>
            </div>
            <fieldset disabled={busy} className="workflow-stack quote-items">
              <legend className="sr-only">
                <T>Your quote basket</T>
              </legend>
              {items.map((item) => (
                <article className="workflow-card quote-row" key={item.key}>
                  <div className="quote-product-image">
                    {item.image ? (
                      <img
                        src={imageAtWidth(item.image, 240)}
                        alt=""
                        width="80"
                        height="80"
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.hidden = true
                        }}
                      />
                    ) : (
                      <Package size={28} />
                    )}
                  </div>
                  <div className="quote-product-copy">
                    <Link to={`/products/${item.productId}`}>
                      <T>{item.name}</T>
                    </Link>
                    <p>
                      <bdi dir="auto">
                        <T>{item.size}</T>
                      </bdi>
                    </p>
                  </div>
                  <label>
                    <T>Quantity</T>
                    <LocalizedInput
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max="999"
                      step="1"
                      placeholder="e.g., 1"
                      value={item.quantity}
                      onChange={(event) =>
                        change((previous) =>
                          previous.map((row) =>
                            row.key === item.key ? { ...row, quantity: event.target.value } : row,
                          ),
                        )
                      }
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      change((previous) => previous.filter((row) => row.key !== item.key))
                    }
                  >
                    <Trash2 size={16} />
                    <T>Remove</T>
                  </button>
                </article>
              ))}
            </fieldset>
            <Link className="quote-add-more" to="/products">
              <T>Add more products</T>
            </Link>
            <OrderingInfo />
          </section>
          <aside className="quote-summary">
            {result ? (
              <div className="workflow-card" role="status">
                <h2>
                  <T>Quote request saved</T>
                </h2>
                <p>
                  <T>Reference: </T>
                  <bdi>{result.reference}</bdi>
                </p>
                <p>
                  <T>{responseMessage}</T>
                </p>
                <p>
                  <T>
                    Your request is already saved. WhatsApp is optional if you want to discuss it
                    with our team.
                  </T>
                </p>
                <a
                  className="harvest-button"
                  href={getWhatsAppLink(contact.whatsapp, result.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <T>Send via WhatsApp</T>
                </a>
                <button
                  type="button"
                  className="quote-clear"
                  onClick={() => {
                    clearPendingQuote()
                    attempt.current = null
                    change([])
                  }}
                >
                  <T>Clear basket</T>
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="workflow-card workflow-form" aria-busy={busy}>
                <h2>
                  <T>Request your quote</T>
                </h2>
                <p>
                  <strong>{items.length}</strong> <T>Products</T>
                  <span aria-hidden="true"> · </span>
                  <strong>{items.reduce((sum, item) => sum + item.quantity, 0)}</strong>{' '}
                  <T>Quantity</T>
                </p>
                <p className="quote-price-note">
                  <T>Our team will confirm pricing and availability.</T>
                </p>
                <fieldset disabled={busy} className="workflow-form">
                  <label>
                    <T>Your Name</T>
                    <LocalizedInput
                      required
                      minLength="2"
                      maxLength="100"
                      autoComplete="name"
                      placeholder="e.g., Ahmed Ali"
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                    />
                  </label>
                  <label>
                    <T>Phone Number</T>
                    <LocalizedInput
                      required
                      type="tel"
                      maxLength="20"
                      autoComplete="tel"
                      placeholder="e.g., 03001234567"
                      value={form.phone}
                      onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    />
                  </label>
                  <label>
                    <T>Collection or delivery preference</T>
                    <select
                      value={form.fulfillment}
                      onChange={(event) => setForm({ ...form, fulfillment: event.target.value })}
                    >
                      {[
                        ['undecided', 'Confirm with our team'],
                        ['collection', 'Shop collection'],
                        ['delivery', 'Delivery'],
                      ].map(([value, label]) => (
                        <option key={value} value={value}>
                          <T>{label}</T>
                        </option>
                      ))}
                    </select>
                  </label>
                  {form.fulfillment === 'delivery' && (
                    <label>
                      <T>Village / field location</T>
                      <LocalizedInput
                        required
                        maxLength="200"
                        autoComplete="address-level2"
                        placeholder="e.g., Village name, Minchinabad"
                        value={form.location}
                        onChange={(event) => setForm({ ...form, location: event.target.value })}
                      />
                    </label>
                  )}
                  <FormFeedback>{error}</FormFeedback>
                  <Localized as="button" type="submit" className="harvest-button" disabled={busy}>
                    <T>{busy ? 'Submitting...' : 'Save quote request'}</T>
                  </Localized>
                </fieldset>
              </form>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
