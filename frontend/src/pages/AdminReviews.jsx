import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminReviews.css'

const API_URL = 'http://localhost:5000'

function AdminReviews() {
  const navigate = useNavigate()
  const token = localStorage.getItem('cinescope_token')

  const [reviews, setReviews] = useState([])
  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  const readResponse = async (response) => {
    const text = await response.text()

    try {
      return text ? JSON.parse(text) : {}
    } catch {
      throw new Error('Server returned an invalid response.')
    }
  }

  const fetchReviews = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/reviews`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Reviews load failed')
      }

      setReviews(Array.isArray(data) ? data : [])

    } catch (error) {
      alert(error.message || 'Server connection failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const user = JSON.parse(
      localStorage.getItem('cinescope_user') || 'null'
    )

    if (!token || user?.role !== 'admin') {
      navigate('/login')
      return
    }

    fetchReviews()
  }, [navigate, token])

  const deleteReview = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return
    }

    try {
      setDeletingId(id)

      const response = await fetch(`${API_URL}/api/reviews/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed')
      }

      setReviews(prev =>
        prev.filter(review => review._id !== id)
      )

      alert('Review deleted successfully!')

    } catch (error) {
      alert(error.message || 'Server connection failed')
    } finally {
      setDeletingId(null)
    }
  }

  const filteredReviews = useMemo(() => {
    return reviews.filter(review => {
      const movieName = review.movie?.title || ''
      const userName = review.user?.name || review.userName || ''
      const email = review.user?.email || ''
      const comment = review.comment || ''

      const searchText =
        `${movieName} ${userName} ${email} ${comment}`.toLowerCase()

      const matchesSearch = searchText.includes(search.toLowerCase())

      const matchesRating =
        ratingFilter === 'all' ||
        (ratingFilter === 'high' && Number(review.rating) >= 8) ||
        (ratingFilter === 'low' && Number(review.rating) < 8)

      return matchesSearch && matchesRating
    })
  }, [reviews, search, ratingFilter])

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) => total + Number(review.rating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : '0.0'

  const cardStyle = {
    background: '#19162b',
    border: '1px solid #302a48',
    borderRadius: 14,
    padding: 20
  }

  const inputStyle = {
    width: '100%',
    padding: 13,
    background: '#100e1c',
    color: 'white',
    border: '1px solid #39334f',
    borderRadius: 8,
    boxSizing: 'border-box',
    outline: 'none'
  }

  if (loading) {
    return (
      <div className="admin-reviews-page">
        <h2 className="reviews-loading">Loading Reviews...</h2>
      </div>
    )
  }

  return (
    <div className="admin-reviews-page">

      {/* HEADER */}

      <div className="reviews-heading">
        <h1>Review Management</h1>
        <p>Monitor and manage all CineScope movie reviews.</p>
      </div>

      {/* STATISTICS */}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
        gap: 18,
        margin: '25px 0'
      }}>

        <div style={cardStyle}>
          <p style={{ color: '#a78bfa' }}>Total Reviews</p>
          <h1>{reviews.length}</h1>
        </div>

        <div style={cardStyle}>
          <p style={{ color: '#a78bfa' }}>Average Rating</p>
          <h1>⭐ {averageRating}/10</h1>
        </div>

        <div style={cardStyle}>
          <p style={{ color: '#a78bfa' }}>High Rated Reviews</p>
          <h1>
            {reviews.filter(review => Number(review.rating) >= 8).length}
          </h1>
        </div>

      </div>

      {/* SEARCH AND FILTER */}

      <div style={{
        display: 'flex',
        gap: 12,
        flexWrap: 'wrap',
        marginBottom: 25
      }}>

        <input
          type="text"
          placeholder="Search movie, user, email or comment..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            ...inputStyle,
            flex: '1 1 250px'
          }}
        />

        <select
          value={ratingFilter}
          onChange={e => setRatingFilter(e.target.value)}
          style={{
            ...inputStyle,
            width: 'auto',
            minWidth: 170
          }}
        >
          <option value="all">All Ratings</option>
          <option value="high">High Rating (8–10)</option>
          <option value="low">Low Rating (Below 8)</option>
        </select>

      </div>

      {/* REVIEW LIST */}

      <div className="reviews-list">

        {filteredReviews.length === 0 ? (

          <h3 className="no-reviews">
            {reviews.length === 0
              ? 'No reviews found.'
              : 'No matching reviews found.'}
          </h3>

        ) : (

          filteredReviews.map(review => (

            <div className="review-card" key={review._id}>

              <div className="review-top">

                <div>
                  <h3>
                    {review.movie?.title || 'Movie unavailable'}
                  </h3>

                  <p>
                    By: {review.user?.name || review.userName || 'Unknown User'}
                  </p>

                  <small>
                    {review.user?.email || 'Email unavailable'}
                  </small>
                </div>

                <span className="review-rating">
                  ⭐ {review.rating}/10
                </span>

              </div>

              <p className="review-comment">
                {review.comment || 'No comment'}
              </p>

              <div className="review-bottom">

                <small>
                  {review.createdAt
                    ? new Date(review.createdAt).toLocaleDateString()
                    : 'Date unavailable'}
                </small>

                <button
                  disabled={deletingId === review._id}
                  onClick={() => deleteReview(review._id)}
                  style={{
                    opacity: deletingId === review._id ? 0.6 : 1,
                    cursor: deletingId === review._id
                      ? 'not-allowed'
                      : 'pointer'
                  }}
                >
                  {deletingId === review._id
                    ? 'Deleting...'
                    : 'Delete Review'}
                </button>

              </div>

            </div>

          ))

        )}

      </div>

      <p style={{
        color: '#9691aa',
        marginTop: 20
      }}>
        Showing {filteredReviews.length} of {reviews.length} reviews
      </p>

    </div>
  )
}

export default AdminReviews