import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './TopRated.css'

const API_URL = 'http://localhost:5000'

function TopRated() {
  const [movies, setMovies] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`${API_URL}/api/movies`)
      .then(res => res.json())
      .then(data => {
        const sortedMovies = [...data]
          .filter(movie => Number(movie.rating || 0) >= 8)
          .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))

        setMovies(sortedMovies)
      })
      .catch(error => console.error('Error:', error))
  }, [])

  return (
    <div className="toprated-page">
      <div className="toprated-heading">
        <span>THE BEST OF CINEMA</span>
        <h1>Top Rated Movies</h1>
        <p>Discover the highest-rated movies in our collection.</p>
      </div>

      {movies.length === 0 ? (
        <div className="toprated-empty">
          <h2>No top-rated movies yet</h2>
          <p>Movies with a rating of 8 or above will appear here.</p>
          <button onClick={() => navigate('/explore')}>
            Explore Movies →
          </button>
        </div>
      ) : (
        <div className="toprated-grid">
          {movies.map((movie, index) => (
            <article className="toprated-card" key={movie._id}>
              <div className="toprated-poster">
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
                  <div className="toprated-placeholder">🎬</div>
                )}

                <span className="toprated-rank">TOP {index + 1}</span>
              </div>

              <div className="toprated-info">
                <h3>{movie.title}</h3>
                <p>{movie.genre} • {movie.releaseYear}</p>
                <span>⭐ {movie.rating}/10</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default TopRated