import { useCallback, useEffect, useState } from 'react'
import { apiAdminDelete, apiAdminGet, apiAdminPost, apiAdminPut } from '../../api'
import './admin.css'

const emptyForm = { roomId: '', customerId: '', date: '', notes: '' }

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [b, r, c] = await Promise.all([
        apiAdminGet('/api/admin/bookings'),
        apiAdminGet('/api/admin/rooms'),
        apiAdminGet('/api/admin/customers'),
      ])
      setBookings(Array.isArray(b) ? b : [])
      setRooms(Array.isArray(r) ? r : [])
      setCustomers(Array.isArray(c) ? c : [])
    } catch (e) {
      setError(e.message || 'Failed to load data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  function startEdit(row) {
    setEditingId(row.id)
    setForm({
      roomId: row.roomId || '',
      customerId: row.customerId || '',
      date: row.date || '',
      notes: row.notes || '',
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
      roomId: form.roomId,
      customerId: form.customerId,
      date: form.date,
      notes: form.notes.trim(),
    }
    try {
      if (editingId) {
        await apiAdminPut(`/api/admin/bookings/${editingId}`, payload)
      } else {
        await apiAdminPost('/api/admin/bookings', payload)
      }
      cancelEdit()
      await loadAll()
    } catch (err) {
      setError(err.message || 'Save failed.')
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this booking? The date becomes available again.')) return
    setError('')
    try {
      await apiAdminDelete(`/api/admin/bookings/${id}`)
      if (editingId === id) cancelEdit()
      await loadAll()
    } catch (err) {
      setError(err.message || 'Delete failed.')
    }
  }

  return (
    <div className="admin-panel">
      <h2>Bookings</h2>
      <p>Assign a room, customer, and night. Each room can have at most one booking per date.</p>

      <form className="admin-form-grid" onSubmit={handleSubmit}>
        <label className="admin-label">
          Room
          <select
            className="admin-select"
            value={form.roomId}
            onChange={(e) => setForm((f) => ({ ...f, roomId: e.target.value }))}
            required
          >
            <option value="">Select room</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-label">
          Customer
          <select
            className="admin-select"
            value={form.customerId}
            onChange={(e) => setForm((f) => ({ ...f, customerId: e.target.value }))}
            required
          >
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
        </label>
        <label className="admin-label">
          Date
          <input
            className="admin-input"
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            required
          />
        </label>
        <label className="admin-label" style={{ gridColumn: '1 / -1' }}>
          Notes
          <textarea
            className="admin-textarea"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
        </label>
        <div className="admin-form-actions">
          <button type="submit" className="admin-btn admin-btn-primary">
            {editingId ? 'Update booking' : 'Add booking'}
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
                <th>Date</th>
                <th>Room</th>
                <th>Guest</th>
                <th>Email</th>
                <th>Notes</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.date}</td>
                  <td>{b.roomName}</td>
                  <td>{b.guestName}</td>
                  <td>{b.guestEmail}</td>
                  <td>{b.notes || '—'}</td>
                  <td>
                    <div className="admin-table-actions">
                      <button type="button" className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => startEdit(b)}>
                        Edit
                      </button>
                      <button type="button" className="admin-btn admin-btn-danger admin-btn-sm" onClick={() => handleDelete(b.id)}>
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
