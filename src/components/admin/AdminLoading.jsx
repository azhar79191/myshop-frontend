import { Localized } from '../../i18n/Language'
export default function AdminLoading() {
  return (
    <Localized as="div" className="admin-loading" role="status" aria-label="Loading">
      <span className="admin-loading-spinner" aria-hidden="true" />
    </Localized>
  )
}
