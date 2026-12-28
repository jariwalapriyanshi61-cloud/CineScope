import { Navigate, Outlet } from 'react-router-dom'

function ProtectedRoute({ adminOnly = false }) {
  const token = localStorage.getItem('cinescope_token')

  let user = null

  try {
    user = JSON.parse(
      localStorage.getItem('cinescope_user') || 'null'
    )
  } catch {
    user = null
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute