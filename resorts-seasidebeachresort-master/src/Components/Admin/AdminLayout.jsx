import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { apiAdminGet, getAdminToken, setAdminToken } from '../../api'
import './admin.css'

export default function AdminLayout() {
  const navigate = useNavigate()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const token = getAdminToken()
    if (!token) {
      navigate('/admin/login', { replace: true })
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        await apiAdminGet('/api/admin/me')
        if (!cancelled) setChecked(true)
      } catch {
        setAdminToken(null)
        if (!cancelled) navigate('/admin/login', { replace: true })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [navigate])

  if (!checked) {
    return (
      <div className="admin-loading">
        <p>Checking session…</p>
      </div>
    )
  }

  function logout() {
    setAdminToken(null)
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <div className="admin-brand">Resort admin</div>
        <nav className="admin-nav">
          <NavLink to="/admin/rooms" className={({ isActive }) => (isActive ? 'active' : '')}>
            Rooms
          </NavLink>
          <NavLink to="/admin/customers" className={({ isActive }) => (isActive ? 'active' : '')}>
            Customers
          </NavLink>
          <NavLink to="/admin/bookings" className={({ isActive }) => (isActive ? 'active' : '')}>
            Bookings
          </NavLink>
        </nav>
        <button type="button" className="admin-btn admin-btn-ghost admin-logout" onClick={logout}>
          Log out
        </button>
        <a className="admin-site-link" href="/">
          View public site
        </a>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  )
}
