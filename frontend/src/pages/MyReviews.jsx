import { useEffect, useState } from 'react'
import './MyReviews.css'

const API_URL = 'http://localhost:5000'

function MyReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMyReviews()
  }, [])

  const fetchMyReviews = async () => {
    try {
      const token = localStorage.getItem('cinescope_token')

      if (!token) {
        setError('Please login to view your reviews.')
        setLoading(false)
        return
      }

      const response = await fetch(`${API_URL}/api/user/reviews`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load reviews.')
      }

      setReviews(Array.isArray(data) ? data : [])

    } catch (err) {
      setError(err.message || 'Server connection failed.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="my-reviews-page">
        <h2>Loading Your Reviews...</h2>
      </div>
    )
  }

  return (
    <div className="my-reviews-page">
      <div className="my-reviews-header">
        <p className="my-reviews-subtitle">YOUR ACTIVITY</p>
        <h1>My Reviews</h1>
        <p>All the movie reviews you have shared.</p>
      </div>

      <div className="my-reviews-summary">
        <h2>{reviews.length}</h2>
        <p>Total Reviews</p>
      </div>

      {error ? (
        <div className="my-reviews-empty">
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button onClick={fetchMyReviews}>Try Again</button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="my-reviews-empty">
          <h3>No Reviews Yet</h3>
          <p>You haven't reviewed any movies yet.</p>
        </div>
      ) : (
        <div className="my-reviews-list">
          {reviews.map(review => (
            <div className="my-review-card" key={review._id}>
              <div className="my-review-poster">
                {review.movie?.poster ? (
                  <img
                    src={
                      review.movie.poster.startsWith('http')
                        ? review.movie.poster
                        : `${API_URL}${review.movie.poster}`
                    }
                    alt={review.movie?.title || 'Movie Poster'}
                  />
                ) : (
                  <div className="no-review-poster">
                    No Poster
                  </div>
                )}
              </div>

              <div className="my-review-content">
                <h3>{review.movie?.title || 'Movie Unavailable'}</h3>

                <div className="my-review-details">
                  <span>⭐ {review.rating}/10</span>
                  {review.movie?.genre && (
                    <span>{review.movie.genre}</span>
                  )}
                  {review.movie?.releaseYear && (
                    <span>{review.movie.releaseYear}</span>
                  )}
                </div>

                <p className="my-review-comment">
                  {review.comment || 'No comment'}
                </p>

                <small>
                  Reviewed on: {
                    review.createdAt
                      ? new Date(review.createdAt).toLocaleDateString()
                      : 'Date unavailable'
                  }
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyReviews