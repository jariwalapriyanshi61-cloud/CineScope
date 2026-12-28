import { useEffect, useState } from 'react'
import './MovieDetails.css'

const API = 'http://localhost:5000'

function MovieDetails({ movie, onBack }) {
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(10)
  const [comment, setComment] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const token = localStorage.getItem('cinescope_token')

  let user = null

  try {
    user = JSON.parse(
      localStorage.getItem('cinescope_user') || 'null'
    )
  } catch {
    user = null
  }

  const isAdmin = user?.role === 'admin'

  const posterUrl = movie?.poster
    ? movie.poster.startsWith('http')
      ? movie.poster
      : `${API}${movie.poster}`
    : ''

  // LOAD REVIEWS
  const loadReviews = async () => {
    if (!movie?._id) return

    try {
      const response = await fetch(
        `${API}/api/reviews/${movie._id}`
      )

      const contentType =
        response.headers.get('content-type') || ''

      if (!contentType.includes('application/json')) {
        const errorText = await response.text()

        console.error('REVIEWS API STATUS:', response.status)
        console.error('REVIEWS API RESPONSE:', errorText)

        setMessage(
          `Reviews API Error ${response.status}: ${errorText.slice(0, 200)}`
        )
        return
      }

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Unable to load reviews.')
        return
      }

      setReviews(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Reviews loading failed:', error)
      setMessage('Unable to connect to Reviews API.')
    }
  }

  useEffect(() => {
    loadReviews()
  }, [movie?._id])

  // SUBMIT REVIEW
  const submitReview = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!movie?._id) {
      setMessage('Movie not found.')
      return
    }

    if (!token) {
      setMessage('Please login first to submit a review.')
      return
    }

    if (!comment.trim()) {
      setMessage('Please write your review.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        `${API}/api/reviews/${movie._id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            rating: Number(rating),
            comment: comment.trim()
          })
        }
      )

      const contentType =
        response.headers.get('content-type') || ''

      if (!contentType.includes('application/json')) {
        const errorText = await response.text()

        console.error('REVIEW API STATUS:', response.status)
        console.error('REVIEW API RESPONSE:', errorText)

        setMessage(
          `Review API Error ${response.status}: ${errorText.slice(0, 200)}`
        )
        return
      }

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Review submission failed.')
        return
      }

      setComment('')
      setRating(10)
      setMessage('Review added successfully!')

      await loadReviews()

    } catch (error) {
      console.error('REVIEW ERROR:', error)
      setMessage(error.message || 'Unable to submit review.')
    } finally {
      setLoading(false)
    }
  }

  // DELETE REVIEW
  const deleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return

    if (!token) {
      setMessage('Please login first.')
      return
    }

    try {
      const response = await fetch(
        `${API}/api/reviews/${reviewId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const contentType =
        response.headers.get('content-type') || ''

      if (!contentType.includes('application/json')) {
        const errorText = await response.text()

        console.error('DELETE API STATUS:', response.status)
        console.error('DELETE API RESPONSE:', errorText)

        setMessage(
          `Delete API Error ${response.status}: ${errorText.slice(0, 200)}`
        )
        return
      }

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Delete failed.')
        return
      }

      setMessage('Review deleted successfully!')
      await loadReviews()

    } catch (error) {
      console.error('DELETE REVIEW ERROR:', error)
      setMessage('Unable to delete review.')
    }
  }

  if (!movie) {
    return <h2>Movie not found</h2>
  }

  return (
    <div className="movie-details-page">

      <button className="back-button" onClick={onBack}>
        ← Back to Movies
      </button>

      <div className="movie-details-container">

        <div className="details-poster-wrapper">
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={movie.title}
              className="details-poster"
            />
          ) : (
            <div className="details-no-poster">🎬</div>
          )}
        </div>

        <div className="details-content">

          <span className="details-label">
            CINESCOPE • MOVIE DETAILS
          </span>

          <h1>{movie.title}</h1>

          <div className="details-meta">
            <span>{movie.releaseYear}</span>
            <span>{movie.genre}</span>
          </div>

          <div className="details-rating">
            <span>⭐</span>
            <strong>{movie.rating || 'N/A'}</strong>
            <small>/ 10</small>
          </div>

          <div className="details-description">
            <h2>About the Movie</h2>
            <p>
              {movie.description || 'No description available.'}
            </p>
          </div>

          <button
            className="details-explore-button"
            onClick={onBack}
          >
            Explore More Movies →
          </button>

        </div>
      </div>

      {/* REVIEWS SECTION */}

      <div className="reviews-section">

        <div className="reviews-heading">
          <span>COMMUNITY</span>
          <h2>Movie Reviews</h2>
          <p>Share your thoughts about {movie.title}</p>
        </div>

        {/* REVIEW FORM */}

        <div className="review-form-card">

          <h3>Write Your Review</h3>

          <form onSubmit={submitReview}>

            <label>Your Rating</label>

            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            >
              {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((num) => (
                <option key={num} value={num}>
                  {num} / 10
                </option>
              ))}
            </select>

            <label>Your Review</label>

            <textarea
              placeholder="What did you think about this movie?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows="4"
              required
            />

            <button
              type="submit"
              className="review-submit-button"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Review →'}
            </button>

            {message && (
              <p className="review-message">
                {message}
              </p>
            )}

          </form>

        </div>

        {/* ALL REVIEWS */}

        <div className="all-reviews">

          <h3>All Reviews ({reviews.length})</h3>

          {reviews.length === 0 ? (
            <div className="no-reviews">
              <span>💬</span>
              <p>No reviews yet. Be the first to review!</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div className="review-card" key={review._id}>

                <div className="review-user-info">

                  <div className="review-avatar">
                    {review.userName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>

                  <div>
                    <h4>{review.userName}</h4>
                    <small>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </small>
                  </div>

                  <div className="review-rating">
                    ⭐ {review.rating}/10
                  </div>

                </div>

                <p className="review-comment">
                  {review.comment}
                </p>

                {isAdmin && (
                  <button
                    className="review-delete-button"
                    onClick={() => deleteReview(review._id)}
                  >
                    Delete Review
                  </button>
                )}

              </div>
            ))
          )}

        </div>

      </div>

    </div>
  )
}

export default MovieDetails