import AdminLoading from '../../components/admin/AdminLoading'
import NotificationDeliveries from '../../components/admin/NotificationDeliveries'
import { Localized } from '../../i18n/Language'
import { T, useLanguage } from '../../i18n/Language'
import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import SEO from '../../components/common/SEO'
import '../../styles/workflows.css'
export default function Dashboard() {
  const { locale } = useLanguage()
  const { data, loading, error, refetch } = useFetch('/dashboard', { _skipCache: true })
  const summary = data?.data
  if (loading) return <AdminLoading />
  if (error || !summary)
    return (
      <div role="alert">
        <p>
          <T>{error || 'Dashboard unavailable'}</T>
        </p>
        <button onClick={refetch}>
          <T>Retry</T>
        </button>
      </div>
    )
  const cards = [
    ['New quotes', summary.newQuotes || 0, '/admin/quotes?status=New'],
    [
      'Missing product details',
      summary.missingDetails || 0,
      '/admin/products?attention=missing-details',
    ],
    ['New contacts', summary.newContacts, '/admin/contacts?status=New'],
    ['New service requests', summary.newServices, '/admin/service-requests?status=New'],
    ['Pending reviews', summary.pendingReviews, '/admin/testimonials'],
    ['Low stock products', summary.lowStock, '/admin/products?attention=low-stock'],
  ]
  const now = new Date()
  const months = (
    summary.months ||
    Array.from({ length: 6 }, (_, i) => {
      const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1))
      const key = date.toISOString().slice(0, 7)
      return {
        key,
        label: date.toLocaleDateString(locale === 'ur' ? 'ur-PK' : 'en', {
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        }),
      }
    })
  ).map((month) => ({
    ...month,
    label: new Date(`${month.key}-01T00:00:00Z`).toLocaleDateString(
      locale === 'ur' ? 'ur-PK' : 'en',
      { month: 'short', year: 'numeric', timeZone: 'UTC' },
    ),
    contacts: summary.contactMonths.find((m) => m._id === month.key)?.count || 0,
    products: summary.productMonths.find((m) => m._id === month.key)?.count || 0,
  }))
  const maximum = Math.max(1, ...months.flatMap((m) => [m.contacts, m.products]))
  return (
    <div className="workflow-stack">
      <SEO title="Admin dashboard" noIndex />
      <header>
        <h1 className="text-3xl font-bold">
          <T>Today’s work</T>
        </h1>
        <p>
          <T>New inquiries, follow-ups, and stock that need attention.</T>
        </p>
        <button onClick={refetch}>
          <T>Refresh dashboard</T>
        </button>
      </header>
      <div className="workflow-metrics">
        {cards.map(([label, count, path]) => (
          <Link key={label} className="workflow-card metric" to={path}>
            <strong>
              <T>{count}</T>
            </strong>
            <span>
              <T>{label}</T>
            </span>
          </Link>
        ))}
      </div>
      <div className="workflow-card">
        <h2>
          <T>Follow-up queues</T>
        </h2>
        <div className="flex flex-wrap gap-4">
          <Link to="/admin/quotes?overdue=true">
            <T>Overdue quotes</T> ({summary.overdueQuotes || 0})
          </Link>
          <Link to="/admin/contacts?overdue=true">
            <T>Overdue contact messages</T> ({summary.overdueContacts || 0})
          </Link>
          <Link to="/admin/service-requests?overdue=true">
            <T>Overdue service requests</T> ({summary.overdueServices || 0})
          </Link>
          <Link to="/admin/products/new">
            <T>Add product</T>
          </Link>
          <Link to="/admin/media/new">
            <T>Upload media</T>
          </Link>
        </div>
      </div>
      <NotificationDeliveries />
      <section className="workflow-card">
        <h2>
          <T>Last six months</T>
        </h2>
        <p>
          <T>Contacts and new products · Pakistan time</T>
        </p>
        <div className="dashboard-chart">
          {months.map((month) => (
            <div key={month.key} className="dashboard-month">
              <div className="dashboard-bars">
                <Localized
                  as="div"
                  title={`${month.contacts} contacts`}
                  style={{ height: `${Math.max(2, (month.contacts / maximum) * 140)}px` }}
                />
                <Localized
                  as="div"
                  title={`${month.products} products`}
                  style={{ height: `${Math.max(2, (month.products / maximum) * 140)}px` }}
                />
              </div>
              <span>
                <T>{month.label}</T>
              </span>
              <small>
                <T>{month.contacts}</T>
                <T> contacts / </T>
                <T>{month.products}</T>
                <T> products</T>
              </small>
            </div>
          ))}
        </div>
      </section>
      <section className="workflow-card">
        <h2>
          <T>Catalog overview</T>
        </h2>
        <p>
          <T>{summary.products}</T>
          <T> products · </T>
          <T>{summary.contacts}</T>
          <T> contacts · </T>
          <T>{summary.services}</T>
          <T> services · </T>
          <T>{summary.gallery}</T>
          <T> media · </T>
          <T>{summary.faqs}</T>
          <T> FAQs · </T>
          <T>{summary.brands}</T>
          <T> brands · </T>
          <T>{summary.testimonials}</T>
          <T> testimonials</T>
        </p>
        {summary.categories.map((category) => (
          <p key={category._id}>
            <T>{category._id}</T>:{' '}
            <strong>
              <T>{category.count}</T>
            </strong>
          </p>
        ))}
      </section>
    </div>
  )
}
