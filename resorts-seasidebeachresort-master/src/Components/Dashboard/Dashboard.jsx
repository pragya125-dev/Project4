import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiGet } from '../../api'
import './Dashboard.css'

function Dashboard() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiGet('/api/bookings')
      setBookings(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message || 'Could not load bookings.')
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="dash-page">
      <h6>━━ Dashboard ━━</h6>
      <h2>Bookings overview</h2>
      <p className="dash-lead">
        Public snapshot of reservations by room. Manage data in{' '}
        <Link to="/admin/login" className="dash-link">
          Admin
        </Link>
        .
      </p>

      <div className="dash-toolbar">
        <button type="button" className="dash-refresh" onClick={load} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
        <Link to="/book" className="dash-link">
          Open booking page
        </Link>
      </div>

      {error && <p className="dash-error">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <p className="dash-empty">No bookings yet. Share the booking page with guests.</p>
      )}

      {bookings.length > 0 && (
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Room</th>
                <th>Booked at</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.date}</td>
                  <td>{b.roomName}</td>
                  <td>{b.createdAt ? new Date(b.createdAt).toLocaleString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="dash-foot">
        Total: <strong>{bookings.length}</strong> booking{bookings.length === 1 ? '' : 's'}
      </p>
    </div>
  )
}

export default Dashboard
