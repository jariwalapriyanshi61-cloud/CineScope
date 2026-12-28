import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:5000'

function AdminUsers() {
  const navigate = useNavigate()
  const token = localStorage.getItem('cinescope_token')

  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const currentUser = JSON.parse(
      localStorage.getItem('cinescope_user') || 'null'
    )

    if (!token || currentUser?.role !== 'admin') {
      navigate('/login')
      return
    }

    loadUsers()
  }, [navigate, token])

  const loadUsers = async () => {
    try {
      const response = await fetch(`${API}/api/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load users')
      }

      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const activeUsers = users.filter(user => user.isActive).length
  const blockedUsers = users.length - activeUsers

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch =
        `${user.name} ${user.email} ${user.role}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && user.isActive) ||
        (statusFilter === 'Blocked' && !user.isActive)

      return matchesSearch && matchesStatus
    })
  }, [users, search, statusFilter])

  const updateStatus = async (user) => {
    const newStatus = !user.isActive
    const action = newStatus ? 'activate' : 'block'

    if (!window.confirm(`Are you sure you want to ${action} ${user.name}?`)) {
      return
    }

    setActionLoading(user._id)
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        `${API}/api/admin/users/${user._id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            isActive: newStatus
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Status update failed')
      }

      setUsers(previous =>
        previous.map(item =>
          item._id === user._id ? data.user : item
        )
      )

      setMessage(data.message || 'User status updated successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading('')
    }
  }

  const deleteUser = async (user) => {
    if (!window.confirm(
      `Are you sure you want to permanently delete ${user.name}?`
    )) {
      return
    }

    setActionLoading(user._id)
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        `${API}/api/admin/users/${user._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'User deletion failed')
      }

      setUsers(previous =>
        previous.filter(item => item._id !== user._id)
      )

      setMessage(data.message || 'User deleted successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading('')
    }
  }

  const styles = {
    page: {
      minHeight: '85vh',
      background: '#0c0a16',
      color: 'white',
      padding: '35px 4%',
      fontFamily: 'DM Sans, sans-serif'
    },
    card: {
      background: '#19162b',
      padding: 22,
      borderRadius: 15,
      border: '1px solid #302a48'
    },
    input: {
      width: '100%',
      padding: 13,
      background: '#100e1c',
      color: 'white',
      border: '1px solid #39334f',
      borderRadius: 8,
      boxSizing: 'border-box',
      outline: 'none'
    },
    button: {
      padding: '9px 13px',
      border: 'none',
      borderRadius: 7,
      cursor: 'pointer',
      fontWeight: 'bold',
      fontSize: 12
    }
  }

  if (loading) {
    return (
      <h2 style={{ color: 'white', padding: 40 }}>
        Loading Users...
      </h2>
    )
  }

  return (
    <div style={styles.page}>

      <p style={{
        color: '#a78bfa',
        fontSize: 13,
        fontWeight: 'bold',
        letterSpacing: 2
      }}>
        CINESCOPE ADMINISTRATION
      </p>

      <h1 style={{ fontSize: 32, marginTop: 10 }}>
        User Management
      </h1>

      <p style={{ color: '#9691aa', marginTop: 8 }}>
        View, search and manage all registered users.
      </p>

      {/* STATISTICS */}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
        gap: 18,
        marginTop: 30
      }}>

        <div style={styles.card}>
          <p style={{ color: '#a78bfa' }}>Total Users</p>
          <h1>{users.length}</h1>
        </div>

        <div style={styles.card}>
          <p style={{ color: '#4ade80' }}>Active Users</p>
          <h1>{activeUsers}</h1>
        </div>

        <div style={styles.card}>
          <p style={{ color: '#f87171' }}>Blocked Users</p>
          <h1>{blockedUsers}</h1>
        </div>

      </div>

      {/* USER TABLE */}

      <section style={{ ...styles.card, marginTop: 30 }}>

        <h2>All Registered Users</h2>

        {message && (
          <p style={{
            color: '#4ade80',
            background: '#123323',
            padding: 12,
            borderRadius: 8,
            marginTop: 15
          }}>
            {message}
          </p>
        )}

        {error && (
          <p style={{
            color: '#f87171',
            background: '#351820',
            padding: 12,
            borderRadius: 8,
            marginTop: 15
          }}>
            {error}
          </p>
        )}

        {/* SEARCH AND FILTER */}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
          gap: 15,
          margin: '22px 0'
        }}>

          <input
            style={styles.input}
            placeholder="Search name, email or role..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            style={styles.input}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Users</option>
            <option value="Active">Active Users</option>
            <option value="Blocked">Blocked Users</option>
          </select>

        </div>

        <p style={{
          color: '#9691aa',
          fontSize: 13,
          marginBottom: 15
        }}>
          Showing {filteredUsers.length} of {users.length} users
        </p>

        {/* TABLE */}

        <div style={{ overflowX: 'auto' }}>

          <table style={{
            width: '100%',
            minWidth: 850,
            borderCollapse: 'collapse',
            textAlign: 'left'
          }}>

            <thead>
              <tr style={{
                color: '#a78bfa',
                borderBottom: '1px solid #39334f'
              }}>
                {[
                  'Name',
                  'Email',
                  'Role',
                  'Status',
                  'Joined',
                  'Actions'
                ].map(item => (
                  <th key={item} style={{
                    padding: 14,
                    whiteSpace: 'nowrap'
                  }}>
                    {item}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>

              {filteredUsers.map(user => (
                <tr key={user._id} style={{
                  borderBottom: '1px solid #302a48'
                }}>

                  <td style={{ padding: 14 }}>
                    {user.name}
                  </td>

                  <td style={{ padding: 14 }}>
                    {user.email}
                  </td>

                  <td style={{
                    padding: 14,
                    textTransform: 'capitalize'
                  }}>
                    {user.role}
                  </td>

                  <td style={{
                    padding: 14,
                    color: user.isActive ? '#4ade80' : '#f87171',
                    fontWeight: 'bold'
                  }}>
                    {user.isActive ? 'Active' : 'Blocked'}
                  </td>

                  <td style={{ padding: 14 }}>
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : '—'}
                  </td>

                  <td style={{ padding: 14 }}>
                    <div style={{
                      display: 'flex',
                      gap: 8
                    }}>

                      <button
                        style={{
                          ...styles.button,
                          background: user.isActive ? '#71343d' : '#17613b',
                          color: 'white'
                        }}
                        disabled={
                          actionLoading === user._id ||
                          user.role === 'admin'
                        }
                        onClick={() => updateStatus(user)}
                      >
                        {actionLoading === user._id
                          ? 'Please wait...'
                          : user.isActive ? 'Block' : 'Activate'}
                      </button>

                      <button
                        style={{
                          ...styles.button,
                          background: '#8b2635',
                          color: 'white'
                        }}
                        disabled={
                          actionLoading === user._id ||
                          user.role === 'admin'
                        }
                        onClick={() => deleteUser(user)}
                      >
                        Delete
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredUsers.length === 0 && (
            <p style={{
              padding: 25,
              color: '#9691aa',
              textAlign: 'center'
            }}>
              No users found.
            </p>
          )}

        </div>

      </section>

      <div style={{
        textAlign: 'center',
        color: '#777187',
        marginTop: 45,
        padding: 20,
        borderTop: '1px solid #302a48'
      }}>
        <p>CineScope Admin Panel © 2026</p>
        <small>Manage. Monitor. Discover.</small>
      </div>

    </div>
  )
}

export default AdminUsers