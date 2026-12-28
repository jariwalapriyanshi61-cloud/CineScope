import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './UserDashboard.css'

const API_URL = 'http://localhost:5000'

function UserDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('cinescope_token')

    if (!token) {
      navigate('/login')
      return
    }

    const fetchDashboard = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) {
          navigate('/login')
          return
        }

        const data = await response.json()
        const currentUser = data.user || data
        setUser(currentUser)

        const reviewResponse = await fetch(
          `${API_URL}/api/user/reviews`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (reviewResponse.ok) {
          const reviewData = await reviewResponse.json()
          setReviews(Array.isArray(reviewData) ? reviewData : [])
        }
      } catch (error) {
        console.error('Dashboard error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [navigate])

  const logout = () => {
    localStorage.removeItem('cinescope_token')
    localStorage.removeItem('cinescope_user')
    navigate('/login')
  }

  if (loading) {
    return <div className="user-dashboard-loading">Loading Dashboard...</div>
  }

  if (!user) return null

  const profileImage = user.profileImage
    ? user.profileImage.startsWith('http')
      ? user.profileImage
      : `${API_URL}${user.profileImage}`
    : ''

  return (
    <div className="user-dashboard">
      <div className="user-dashboard-header">
        <div>
          <span className="dashboard-eyebrow">CINESCOPE MEMBER AREA</span>
          <h1>My Dashboard</h1>
          <p>Welcome back, {user.name}!</p>
        </div>

        <div className="user-dashboard-actions">
          <button
            className="user-edit-btn"
            onClick={() => navigate('/edit-profile')}
          >
            Edit Profile
          </button>

          <button onClick={logout} className="user-logout-btn">
            Logout
          </button>
        </div>
      </div>

      <div className="user-dashboard-profile">
        <div className="user-dashboard-avatar">
          {profileImage ? (
            <img src={profileImage} alt="Profile" />
          ) : (
            <span>{user.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          )}
        </div>

        <div>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <span className="user-role">{user.role || 'Member'}</span>
          {user.bio && <p className="user-bio">{user.bio}</p>}
        </div>
      </div>

      <div className="user-dashboard-stats">
        <div className="user-stat-card">
          <span>My Reviews</span>
          <h2>{reviews.length}</h2>
        </div>

        <div className="user-stat-card">
          <span>Account Status</span>
          <h2>Active</h2>
        </div>

        <div className="user-stat-card">
          <span>Membership</span>
          <h2>Member</h2>
        </div>
      </div>

      <section className="user-reviews-section">
        <div className="user-section-heading">
          <div>
            <span className="dashboard-eyebrow">YOUR ACTIVITY</span>
            <h2>My Recent Reviews</h2>
          </div>

          <div>
            <button onClick={() => navigate('/my-reviews')}>
              View All Reviews
            </button>

            <button onClick={() => navigate('/explore')}>
              Explore Movies
            </button>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="user-empty-reviews">
            <h3>No reviews yet</h3>
            <p>Explore movies and share your first review.</p>
            <button onClick={() => navigate('/explore')}>
              Discover Movies
            </button>
          </div>
        ) : (
          <div className="user-reviews-list">
            {reviews.slice(0, 3).map(review => (
              <div className="user-review-card" key={review._id}>
                <h3>{review.movie?.title || 'Movie Review'}</h3>
                <p>{review.comment || review.review || 'No comment'}</p>
                <span>Rating: {review.rating || 'N/A'}/10</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default UserDashboard