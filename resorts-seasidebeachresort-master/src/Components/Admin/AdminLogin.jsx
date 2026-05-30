import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiPost, setAdminToken } from '../../api'
import './admin.css'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await apiPost('/api/admin/login', { username, password })
      if (data?.token) {
        setAdminToken(data.token)
        navigate('/admin/rooms', { replace: true })
      } else {
        setError('Login response missing token.')
      }
    } catch (err) {
      const msg = err?.message || ''
      if (msg === 'Failed to fetch' || err?.name === 'TypeError') {
        setError(
          'Cannot reach the API. From the project folder run npm run server (or npm run dev:full) and match PORT in .env.'
        )
      } else {
        setError(msg || 'Login failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h1>Admin sign in</h1>
        <p className="admin-login-hint">
          Default credentials: username <code>admin</code>, password <code>changeme</code> (override with{' '}
          <code>ADMIN_USERNAME</code> / <code>ADMIN_PASSWORD</code> in <code>.env</code>).
          <br />
          <br />
          The API must be running (same <code>PORT</code> as in <code>.env</code>): use{' '}
          <code>npm run dev:full</code> or a second terminal with <code>npm run server</code>.
        </p>
        <form onSubmit={handleSubmit} className="admin-form">
          <label className="admin-label">
            Username
            <input
              className="admin-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label className="admin-label">
            Password
            <input
              className="admin-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="admin-error">{error}</p>}
          <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="admin-login-footer">
          <Link to="/">← Back to site</Link>
        </p>
      </div>
    </div>
  )
}
