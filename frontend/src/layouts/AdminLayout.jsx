import './AdminLayout.css'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

function AdminLayout() {
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('cinescope_token')
    const user = JSON.parse(
      localStorage.getItem('cinescope_user') || 'null'
    )

    if (!token || user?.role !== 'admin') {
      navigate('/login')
    }
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('cinescope_token')
    localStorage.removeItem('cinescope_user')

    window.dispatchEvent(new Event('cinescopeAuthChanged'))
    navigate('/login')
  }

  const linkStyle = ({ isActive }) => ({
    display: 'block',
    padding: '13px 16px',
    borderRadius: '10px',
    color: isActive ? '#ffffff' : '#aaa5bb',
    background: isActive ? '#7652c8' : 'transparent',
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: 600
  })

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">

        <h2 className="admin-logo">
          🎬 Cine<span>Scope</span>
        </h2>

        <p className="admin-label">ADMIN MENU</p>

        <NavLink to="/admin" end style={linkStyle}>
          📊 Dashboard
        </NavLink>

        <NavLink to="/admin/users" style={linkStyle}>
          👥 User Management
        </NavLink>

        <NavLink to="/admin/movies" style={linkStyle}>
          🎬 Movie Management
        </NavLink>

        <NavLink to="/admin/reviews" style={linkStyle}>
          ⭐ Review Management
        </NavLink>

        <NavLink to="/admin/profile" style={linkStyle}>
          👤 My Profile
        </NavLink>

        <div className="admin-sidebar-bottom">
          <NavLink to="/" className="admin-home-link">
            ← Back to Website
          </NavLink>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>

      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h2>Administration Panel</h2>
            <p>Manage your CineScope platform</p>
          </div>

          <span className="admin-badge">
            Administrator
          </span>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>

    </div>
  )
}

export default AdminLayout