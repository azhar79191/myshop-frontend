import { T } from '../../i18n/Language'
import { Children } from 'react'
import { Inbox } from 'lucide-react'
export default function AdminTable({
  headers,
  children,
  emptyMessage = 'No matching records found.',
}) {
  const rows = Children.toArray(children)
  return (
    <section className="admin-table-shell">
      <div className="admin-table-scroll" tabIndex={0}>
        <table className="admin-table admin-data-table w-full">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header} scope="col">
                  <T>{header}</T>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows
            ) : (
              <tr>
                <td colSpan={headers.length}>
                  <div className="admin-empty-state">
                    <Inbox aria-hidden="true" />
                    <p>
                      <T>{emptyMessage}</T>
                    </p>
                    <span>
                      <T>New records will appear here.</T>
                    </span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
