import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const loadUser = () => {
      try {
        const savedUser = localStorage.getItem('cinescope_user')
        setUser(savedUser ? JSON.parse(savedUser) : null)
      } catch {
        setUser(null)
      }
    }

    loadUser()

    window.addEventListener('cinescopeAuthChanged', loadUser)
    window.addEventListener('storage', loadUser)

    return () => {
      window.removeEventListener('cinescopeAuthChanged', loadUser)
      window.removeEventListener('storage', loadUser)
    }
  }, [])

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = () => {
    localStorage.removeItem('cinescope_token')
    localStorage.removeItem('cinescope_user')

    setUser(null)
    closeMenu()
    window.dispatchEvent(new Event('cinescopeAuthChanged'))

    alert('You have logged out successfully!')
    navigate('/login')
  }

  const activeStyle = ({ isActive }) => ({
    color: isActive ? '#a78bfa' : 'white',
    fontWeight: isActive ? 'bold' : 'normal'
  })

  return (
    <nav className="navbar">

      <NavLink to="/" className="brand" onClick={closeMenu}>
        <span className="brand-icon">🎬</span>
        Cine<span>Scope</span>
      </NavLink>

      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <div className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}>

        {user?.role === 'admin' ? (
          <>
            <NavLink to="/admin" style={activeStyle} end onClick={closeMenu}>
              Admin Dashboard
            </NavLink>

            <NavLink to="/admin/users" style={activeStyle} onClick={closeMenu}>
              User Management
            </NavLink>

            <NavLink to="/admin/movies" style={activeStyle} onClick={closeMenu}>
              Movie Management
            </NavLink>

            <NavLink to="/admin/reviews" style={activeStyle} onClick={closeMenu}>
              Review Management
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/" style={activeStyle} end onClick={closeMenu}>Home</NavLink>
            <NavLink to="/explore" style={activeStyle} onClick={closeMenu}>Explore</NavLink>
            <NavLink to="/trending" style={activeStyle} onClick={closeMenu}>Trending</NavLink>
            <NavLink to="/top-rated" style={activeStyle} onClick={closeMenu}>Top Rated</NavLink>
            <NavLink to="/watchlist" style={activeStyle} onClick={closeMenu}>Watchlist</NavLink>

            {user && (
              <NavLink to="/dashboard" style={activeStyle} onClick={closeMenu}>
                Dashboard
              </NavLink>
            )}
          </>
        )}

      </div>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="login-link">
              Hi, {user.name}
            </span>

            <button className="signup-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="login-link" onClick={closeMenu}>
              Login
            </NavLink>

            <NavLink to="/signup" className="signup-button" onClick={closeMenu}>
              Sign Up
            </NavLink>
          </>
        )}
      </div>

    </nav>
  )
}

export default Navbar