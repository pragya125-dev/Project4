import { useCallback, useEffect, useState } from 'react'
import { apiAdminDelete, apiAdminGet, apiAdminPost, apiAdminPut } from '../../api'
import './admin.css'

const emptyForm = { name: '', email: '', phone: '' }

export default function AdminCustomers() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiAdminGet('/api/admin/customers')
      setRows(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message || 'Failed to load customers.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function startEdit(c) {
    setEditingId(c.id)
    setForm({
      name: c.name || '',
      email: c.email || '',
      phone: c.phone || '',
    })
    setError('')
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    }
    try {
      if (editingId) {
        await apiAdminPut(`/api/admin/customers/${editingId}`, payload)
      } else {
        await apiAdminPost('/api/admin/customers', payload)
      }
      cancelEdit()
      await load()
    } catch (err) {
      setError(err.message || 'Save failed.')
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this customer? Fails if they have bookings.')) return
    setError('')
    try {
      await apiAdminDelete(`/api/admin/customers/${id}`)
      if (editingId === id) cancelEdit()
      await load()
    } catch (err) {
      setError(err.message || 'Delete failed.')
    }
  }

  return (
    <div className="admin-panel">
      <h2>Customers</h2>
      <p>Manage guest records. Email must be unique.</p>

      <form className="admin-form-grid" onSubmit={handleSubmit}>
        <label className="admin-label">
          Name
          <input
            className="admin-input"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
        </label>
        <label className="admin-label">
          Email
          <input
            className="admin-input"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            required
          />
        </label>
        <label className="admin-label">
          Phone
          <input
            className="admin-input"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
        </label>
        <div className="admin-form-actions">
          <button type="submit" className="admin-btn admin-btn-primary">
            {editingId ? 'Update customer' : 'Add customer'}
          </button>
          {editingId && (
            <button type="button" className="admin-btn admin-btn-secondary" onClick={cancelEdit}>
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {error && <p className="admin-error">{error}</p>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone || '—'}</td>
                  <td>
                    <div className="admin-table-actions">
                      <button type="button" className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => startEdit(c)}>
                        Edit
                      </button>
                      <button type="button" className="admin-btn admin-btn-danger admin-btn-sm" onClick={() => handleDelete(c.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
