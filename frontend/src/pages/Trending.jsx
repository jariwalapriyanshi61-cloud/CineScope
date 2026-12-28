import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Trending.css'

const API_URL = 'http://localhost:5000'

function Trending() {
  const [movies, setMovies] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`${API_URL}/api/movies`)
      .then(res => res.json())
      .then(data => {
        const sortedMovies = [...data].sort(
          (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
        )
        setMovies(sortedMovies)
      })
      .catch(error => console.error('Error:', error))
  }, [])

  return (
    <div className="trending-page">
      <div className="trending-heading">
        <span>MOST POPULAR RIGHT NOW</span>
        <h1>Trending Movies</h1>
        <p>Explore the movies everyone is talking about.</p>
      </div>

      {movies.length === 0 ? (
        <div className="trending-empty">
          <h2>No movies available</h2>
          <p>Add movies from the Explore page.</p>
          <button onClick={() => navigate('/explore')}>
            Explore Movies →
          </button>
        </div>
      ) : (
        <div className="trending-grid">
          {movies.map((movie, index) => (
            <article className="trending-card" key={movie._id}>
              <div className="trending-poster">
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
                  <div className="trending-placeholder">🎬</div>
                )}

                <span className="trending-rank">#{index + 1}</span>
              </div>

              <div className="trending-info">
                <h3>{movie.title}</h3>
                <p>{movie.genre} • {movie.releaseYear}</p>
                <span>⭐ {movie.rating || 'N/A'}/10</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default Trending