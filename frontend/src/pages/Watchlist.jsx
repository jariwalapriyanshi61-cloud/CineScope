import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Watchlist.css'

const API_URL = 'http://localhost:5000'

function Watchlist() {
  const navigate = useNavigate()
  const [movies, setMovies] = useState([])

  useEffect(() => {
    const savedMovies = JSON.parse(
      localStorage.getItem('cinescope_watchlist') || '[]'
    )
    setMovies(savedMovies)
  }, [])

  const removeMovie = (id) => {
    const updatedMovies = movies.filter(
      movie => movie._id !== id
    )

    setMovies(updatedMovies)
    localStorage.setItem(
      'cinescope_watchlist',
      JSON.stringify(updatedMovies)
    )
  }

  return (
    <div className="watchlist-page">
      <div className="watchlist-heading">
        <span>YOUR PERSONAL COLLECTION</span>
        <h1>My Watchlist</h1>
        <p>Your favourite movies, all in one place.</p>
      </div>

      {movies.length === 0 ? (
        <div className="empty-watchlist">
          <div>🎬</div>
          <h2>Your watchlist is empty</h2>
          <p>Explore movies and add your favourites here.</p>
          <button onClick={() => navigate('/explore')}>
            Explore Movies →
          </button>
        </div>
      ) : (
        <div className="watchlist-grid">
          {movies.map(movie => (
            <article className="watchlist-card" key={movie._id}>
              {movie.poster ? (
                <img
                  src={
                    movie.poster.startsWith('http')
                      ? movie.poster
                      : `${API_URL}${movie.poster}`
                  }
                  alt={movie.title}
                />
              ) : (
                <div className="watchlist-placeholder">🎬</div>
              )}

              <div className="watchlist-info">
                <h3>{movie.title}</h3>
                <p>{movie.genre} • {movie.releaseYear}</p>
                <p>⭐ {movie.rating || 'N/A'}/10</p>

                <button onClick={() => removeMovie(movie._id)}>
                  Remove from Watchlist
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default Watchlist