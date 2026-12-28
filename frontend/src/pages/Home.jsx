import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Home.css'

const API_URL = 'http://localhost:5000/api/movies'
const SERVER_URL = 'http://localhost:5000'

function Home() {
  const navigate = useNavigate()
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await fetch(API_URL)
        if (!response.ok) throw new Error('Failed to fetch movies')

        const data = await response.json()
        setMovies(data)
      } catch (error) {
        console.error('Movies loading error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMovies()
  }, [])

  const trendingMovies = [...movies]
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    .slice(0, 6)

  const getPosterUrl = (poster) => {
    if (!poster) return ''

    if (poster.startsWith('http://') || poster.startsWith('https://')) {
      return poster
    }

    return `${SERVER_URL}${poster.startsWith('/') ? '' : '/'}${poster}`
  }

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <span className="hero-tag">✦ WELCOME TO CINESCOPE</span>

          <h1>
            Discover Movies.
            <br />
            Experience Stories.
          </h1>

          <p>
            Explore the world of cinema, discover trending movies
            and find your next favourite story.
          </p>

          <div className="hero-buttons">
            <button onClick={() => navigate('/explore')}>
              Explore Movies →
            </button>
          </div>

          <div className="hero-bottom">
            <span>YOUR NEXT MOVIE STARTS HERE</span>
            <span>01 / CINESCOPE</span>
          </div>
        </div>
      </section>

      <section className="trending-section">
        <div className="trending-heading">
          <div>
            <span className="section-tag">HANDPICKED FOR YOU</span>
            <h2>Trending Movies</h2>
            <p>Discover the movies everyone is talking about.</p>
          </div>

          <button onClick={() => navigate('/explore')}>
            View All Movies →
          </button>
        </div>

        {loading ? (
          <p className="movie-message">Loading movies...</p>
        ) : trendingMovies.length === 0 ? (
          <p className="movie-message">
            No movies available. Add movies from Explore.
          </p>
        ) : (
          <div className="trending-grid">
            {trendingMovies.map((movie) => (
              <article className="trending-card" key={movie._id}>
                {movie.poster ? (
                  <img
                    src={getPosterUrl(movie.poster)}
                    alt={movie.title}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="trending-placeholder">🎬</div>
                )}

                <div className="trending-info">
                  <span className="movie-rating">
                    ⭐ {movie.rating || 'N/A'}
                  </span>

                  <h3>{movie.title}</h3>

                  <p>
                    {movie.genre} • {movie.releaseYear}
                  </p>

                  <button onClick={() => navigate('/explore')}>
                    Explore Movie →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Home