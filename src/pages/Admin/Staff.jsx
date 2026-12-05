import AdminTable from '../../components/admin/AdminTable'
import AdminLoading from '../../components/admin/AdminLoading'
import SearchableSelect from '../../components/admin/SearchableSelect'
import { T } from '../../i18n/Language'
import { useEffect, useState } from 'react'
import { getAdminUser } from '../../services/authService'
import api from '../../api/axios'
export default function Staff() {
  const current = getAdminUser()
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    role: 'admin',
  })
  const allowed = current?.role === 'superadmin'
  useEffect(() => {
    if (allowed)
      api
        .get('/auth/admins')
        .then((response) => setStaff(response.data.data))
        .catch((failure) => setError(failure.message))
        .finally(() => setLoading(false))
  }, [allowed])
  if (!allowed)
    return (
      <p role="alert">
        <T>Staff management requires a superadmin.</T>
      </p>
    )
  const create = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post('/auth/admin', form)
      setForm({ username: '', email: '', fullName: '', password: '', role: 'admin' })
      const response = await api.get('/auth/admins')
      setStaff(response.data.data)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="workflow-stack">
      <h1 className="text-3xl font-bold">
        <T>Staff accounts</T>
      </h1>
      {error && (
        <p role="alert">
          <T>{error}</T>
        </p>
      )}
      <form onSubmit={create} className="workflow-form workflow-card">
        <h2>
          <T>Create staff account</T>
        </h2>
        <div className="workflow-grid">
          {[
            ['username', 'Username'],
            ['fullName', 'Full name'],
            ['email', 'Email'],
            ['password', 'Temporary password'],
          ].map(([key, label]) => (
            <label key={key}>
              <T>{label}</T>
              <input
                placeholder={
                  {
                    username: 'e.g., ahmed.ali',
                    fullName: 'e.g., Ahmed Ali',
                    email: 'e.g., ahmed@example.com',
                    password: 'Create a temporary password (12–72 characters)',
                  }[key]
                }
                required
                type={key === 'password' ? 'password' : key === 'email' ? 'email' : 'text'}
                minLength={key === 'password' ? 12 : key === 'username' ? 3 : undefined}
                maxLength={
                  key === 'password' ? 72 : key === 'username' ? 50 : key === 'email' ? 254 : 100
                }
                autoComplete={key === 'password' ? 'new-password' : 'off'}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          ))}
          <label>
            <T>Role</T>
            <SearchableSelect
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="admin">
                <T>Admin</T>
              </option>
              <option value="superadmin">
                <T>Superadmin</T>
              </option>
            </SearchableSelect>
          </label>
        </div>
        <button disabled={busy} className="harvest-button">
          <T>Create account</T>
        </button>
      </form>
      {loading ? (
        <AdminLoading />
      ) : (
        <AdminTable headers={['Staff account', 'Actions']}>
          {staff.map((person) => (
            <tr key={person._id}>
              <td>
                <div>
                  <h2>
                    <T>{person.fullName}</T>
                  </h2>
                  <p>
                    <T>{person.username}</T> · <T>{person.role}</T> ·{' '}
                    <T>{person.isActive ? 'Active' : 'Inactive'}</T>
                  </p>
                </div>
              </td>
              <td>
                <button
                  disabled={busy || person._id === current._id}
                  onClick={async () => {
                    setBusy(true)
                    setError('')
                    try {
                      await api.put(`/auth/admin/${person._id}/status`, {
                        isActive: !person.isActive,
                      })
                      setStaff((previous) =>
                        previous.map((row) =>
                          row._id === person._id ? { ...row, isActive: !person.isActive } : row,
                        ),
                      )
                    } catch (failure) {
                      setError(failure.message)
                    } finally {
                      setBusy(false)
                    }
                  }}
                >
                  <T>{person.isActive ? 'Deactivate' : 'Activate'}</T>
                </button>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  )
}
