import { Localized } from '../../i18n/Language'
import { T } from '../../i18n/Language'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
export default function LeadNotifications() {
  const [counts, setCounts] = useState(null)
  useEffect(() => {
    let active = true
    const load = async () => {
      if (document.hidden) return
      try {
        const response = await api.get('/dashboard', { _skipCache: true })
        if (active) setCounts(response.data.data)
      } catch {
        /* Dashboard displays connection errors. */
      }
    }
    load()
    const timer = setInterval(load, 60000)
    document.addEventListener('visibilitychange', load)
    return () => {
      active = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', load)
    }
  }, [])
  return (
    <Localized
      as={Link}
      to="/admin/dashboard"
      className="quote-nav"
      aria-label={`${counts ? counts.newContacts + counts.newServices + (counts.newQuotes || 0) : 0} new inquiries`}
    >
      <T>Inquiries </T>
      {counts ? counts.newContacts + counts.newServices + (counts.newQuotes || 0) : '…'}
      {counts?.overdue > 0 && (
        <span>
          {' '}
          · <T>{counts.overdue}</T>
          <T> overdue</T>
        </span>
      )}
    </Localized>
  )
}
