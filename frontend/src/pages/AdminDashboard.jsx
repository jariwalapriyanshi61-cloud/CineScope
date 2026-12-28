import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:5000'

function AdminDashboard() {
  const navigate = useNavigate()

  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('cinescope_token')

    const user = JSON.parse(
      localStorage.getItem('cinescope_user') || 'null'
    )

    if (!token || user?.role !== 'admin') {
      navigate('/login')
      return
    }

    const loadDashboard = async () => {
      try {
        const response = await fetch(`${API}/api/admin/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Dashboard loading failed')
        }

        setStats(data)
      } catch (error) {
        alert(error.message)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [navigate])

  const card = {
    background: '#19162b',
    padding: 24,
    borderRadius: 15,
    border: '1px solid #302a48',
    transition: '0.3s'
  }

  const button = {
    padding: '13px 22px',
    background: '#8b5cf6',
    color: 'white',
    border: 0,
    borderRadius: 9,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 12
  }

  if (loading) {
    return (
      <h2 style={{ color: 'white', padding: 40 }}>
        Loading Dashboard...
      </h2>
    )
  }

  if (!stats) {
    return (
      <h2 style={{ color: 'white', padding: 40 }}>
        Dashboard unavailable
      </h2>
    )
  }

  const dashboardCards = [
    {
      name: 'Total Users',
      value: stats.totalUsers,
      icon: '👥'
    },
    {
      name: 'Active Users',
      value: stats.activeUsers,
      icon: '🟢'
    },
    {
      name: 'Inactive Users',
      value: stats.totalUsers - stats.activeUsers,
      icon: '⏸️'
    },
    {
      name: 'Total Movies',
      value: stats.totalMovies,
      icon: '🎬'
    }
  ]

  const managementCards = [
    {
      icon: '👥',
      title: 'User Management',
      description:
        'View registered users, check their details and manage user accounts.',
      button: 'Manage Users',
      path: '/admin/users'
    },
    {
      icon: '🎬',
      title: 'Movie Management',
      description:
        'Add new movies, edit movie information and delete movies.',
      button: 'Manage Movies',
      path: '/admin/movies'
    },
    {
      icon: '⭐',
      title: 'Review Management',
      description:
        'View all movie reviews, monitor user feedback and delete inappropriate reviews.',
      button: 'Manage Reviews',
      path: '/admin/reviews'
    }
  ]

  return (
    <div
      style={{
        minHeight: '85vh',
        background: '#0c0a16',
        color: 'white',
        padding: '35px 4%',
        fontFamily: 'DM Sans, sans-serif'
      }}
    >
      {/* Dashboard Heading */}

      <div>
        <p style={{
          color: '#a78bfa',
          fontSize: 13,
          fontWeight: 'bold',
          letterSpacing: 2
        }}>
          CINESCOPE ADMINISTRATION
        </p>

        <h1 style={{
          fontSize: 32,
          marginTop: 10
        }}>
          Admin Dashboard
        </h1>

        <p style={{
          color: '#9691aa',
          marginTop: 8
        }}>
          Welcome to your CineScope Administration Panel.
          Manage your website from one place.
        </p>
      </div>

      {/* Statistics */}

      <h2 style={{ marginTop: 38, marginBottom: 18 }}>
        Website Overview
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
        gap: 18
      }}>
        {dashboardCards.map((item) => (
          <div key={item.name} style={card}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <p style={{ color: '#a78bfa' }}>
                {item.name}
              </p>

              <span style={{ fontSize: 25 }}>
                {item.icon}
              </span>
            </div>

            <h1 style={{
              fontSize: 34,
              marginTop: 14
            }}>
              {item.value ?? 0}
            </h1>

            <p style={{
              color: '#777187',
              fontSize: 12,
              marginTop: 8
            }}>
              Current website statistics
            </p>
          </div>
        ))}
      </div>

      {/* Management Section */}

      <div style={{ marginTop: 42 }}>
        <h2>Manage Your Website</h2>

        <p style={{
          color: '#9691aa',
          marginTop: 8
        }}>
          Select a section to manage your CineScope platform.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))',
        gap: 20,
        marginTop: 22
      }}>
        {managementCards.map((item) => (
          <div
            key={item.title}
            style={{
              ...card,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start'
            }}
          >
            <span style={{ fontSize: 34 }}>
              {item.icon}
            </span>

            <h2 style={{
              fontSize: 21,
              marginTop: 15
            }}>
              {item.title}
            </h2>

            <p style={{
              color: '#9691aa',
              lineHeight: 1.7,
              fontSize: 14,
              marginTop: 10,
              flex: 1
            }}>
              {item.description}
            </p>

            <button
              style={button}
              onClick={() => navigate(item.path)}
            >
              {item.button} →
            </button>
          </div>
        ))}
      </div>

      {/* Footer */}

      <div style={{
        textAlign: 'center',
        color: '#777187',
        marginTop: 55,
        padding: 20,
        borderTop: '1px solid #302a48'
      }}>
        <p>CineScope Admin Panel © 2026</p>
        <small>Manage. Monitor. Discover.</small>
      </div>

    </div>
  )
}

export default AdminDashboard