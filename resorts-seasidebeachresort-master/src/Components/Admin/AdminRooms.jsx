import { useCallback, useEffect, useState } from 'react'
import { apiAdminDelete, apiAdminGet, apiAdminPost, apiAdminPut } from '../../api'
import './admin.css'

const emptyForm = { name: '', description: '', pricePerNight: '', capacity: '' }

export default function AdminRooms() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiAdminGet('/api/admin/rooms')
      setRows(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message || 'Failed to load rooms.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function startEdit(r) {
    setEditingId(r.id)
    setForm({
      name: r.name || '',
      description: r.description || '',
      pricePerNight: String(r.pricePerNight ?? ''),
      capacity: String(r.capacity ?? ''),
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
      description: form.description.trim(),
      pricePerNight: Number(form.pricePerNight),
      capacity: Number(form.capacity),
    }
    try {
      if (editingId) {
        await apiAdminPut(`/api/admin/rooms/${editingId}`, payload)
      } else {
        await apiAdminPost('/api/admin/rooms', payload)
      }
      cancelEdit()
      await load()
    } catch (err) {
      setError(err.message || 'Save failed.')
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this room? Fails if bookings exist.')) return
    setError('')
    try {
      await apiAdminDelete(`/api/admin/rooms/${id}`)
      if (editingId === id) cancelEdit()
      await load()
    } catch (err) {
      setError(err.message || 'Delete failed.')
    }
  }

  return (
    <div className="admin-panel">
      <h2>Rooms</h2>
      <p>Create, update, or remove rooms. At least one room must exist.</p>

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
        <label className="admin-label" style={{ gridColumn: 'span 2' }}>
          Description
          <input
            className="admin-input"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </label>
        <label className="admin-label">
          Price / night
          <input
            className="admin-input"
            type="number"
            min="0"
            step="0.01"
            value={form.pricePerNight}
            onChange={(e) => setForm((f) => ({ ...f, pricePerNight: e.target.value }))}
          />
        </label>
        <label className="admin-label">
          Capacity
          <input
            className="admin-input"
            type="number"
            min="1"
            step="1"
            value={form.capacity}
            onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
          />
        </label>
        <div className="admin-form-actions">
          <button type="submit" className="admin-btn admin-btn-primary">
            {editingId ? 'Update room' : 'Add room'}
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
                <th>Description</th>
                <th>Price</th>
                <th>Cap.</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.description}</td>
                  <td>{r.pricePerNight}</td>
                  <td>{r.capacity}</td>
                  <td>
                    <div className="admin-table-actions">
                      <button type="button" className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => startEdit(r)}>
                        Edit
                      </button>
                      <button type="button" className="admin-btn admin-btn-danger admin-btn-sm" onClick={() => handleDelete(r.id)}>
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
