import './Explore.css'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MovieDetails from '../MovieDetails'

const API_URL = 'http://localhost:5000'
const MOVIES_URL = `${API_URL}/api/movies`

function Explore() {
  const navigate = useNavigate()

  const [movies, setMovies] = useState([])
  const [search, setSearch] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    title: '',
    description: '',
    genre: '',
    releaseYear: '',
    rating: '',
    poster: ''
  })

  const [editingMovie, setEditingMovie] = useState(null)
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    genre: '',
    releaseYear: '',
    rating: '',
    poster: ''
  })

  const [savingEdit, setSavingEdit] = useState(false)

  const token = localStorage.getItem('cinescope_token')
  const user = JSON.parse(localStorage.getItem('cinescope_user') || 'null')
  const isAdmin = user?.role === 'admin'

  console.log("CURRENT USER:", user)
console.log("USER ROLE:", user?.role)
console.log("IS ADMIN:", isAdmin)

  const getAuthHeaders = (json = false) => ({
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${token}`
  })

  const getPosterUrl = (poster) => {
    if (!poster) return ''
    return poster.startsWith('http') ? poster : `${API_URL}${poster}`
  }

  const readResponse = async (response) => {
    const text = await response.text()

    try {
      return text ? JSON.parse(text) : {}
    } catch {
      throw new Error('Server returned an invalid response.')
    }
  }

  const fetchMovies = async () => {
    try {
      setLoading(true)

      const response = await fetch(MOVIES_URL)

      if (!response.ok) {
        throw new Error('Unable to load movies')
      }

      const data = await response.json()
      setMovies(data)
      setError('')
    } catch {
      setError('Cannot connect to CineScope server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMovies()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    })
  }

  // UPLOAD POSTER FOR NEW MOVIE
  const handlePosterUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!token || !isAdmin) {
      alert('Only Admin can upload posters.')
      navigate('/login')
      return
    }

    const formData = new FormData()
    formData.append('poster', file)

    try {
      const response = await fetch(`${API_URL}/api/upload-poster`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Poster upload failed')
      }

      setForm(prev => ({ ...prev, poster: data.poster }))
      alert('Poster uploaded successfully!')
    } catch (err) {
      alert(err.message)
    }

    e.target.value = ''
  }

  // UPLOAD POSTER WHILE EDITING
  const handleEditPosterUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const formData = new FormData()
    formData.append('poster', file)

    try {
      const response = await fetch(`${API_URL}/api/upload-poster`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Poster upload failed')
      }

      setEditForm(prev => ({
        ...prev,
        poster: data.poster
      }))

      alert('New poster uploaded successfully!')
    } catch (err) {
      alert(err.message)
    }

    e.target.value = ''
  }

  // ADD MOVIE
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!token || !isAdmin) {
      alert('Only Admin can add movies.')
      navigate('/login')
      return
    }

    try {
      setError('')

      const response = await fetch(MOVIES_URL, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          ...form,
          releaseYear: Number(form.releaseYear),
          rating: Number(form.rating)
        })
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Could not add movie')
      }

      setForm({
        title: '',
        description: '',
        genre: '',
        releaseYear: '',
        rating: '',
        poster: ''
      })

      alert('Movie added successfully!')
      await fetchMovies()
    } catch (err) {
      setError(err.message)
    }
  }

  // OPEN EDIT MODAL
  const openEditModal = (movie) => {
    if (!token || !isAdmin) {
      alert('Only Admin can edit movies.')
      navigate('/login')
      return
    }

    setEditingMovie(movie)

    setEditForm({
      title: movie.title || '',
      description: movie.description || '',
      genre: movie.genre || '',
      releaseYear: movie.releaseYear || '',
      rating: movie.rating ?? '',
      poster: movie.poster || ''
    })
  }

  // SAVE ALL EDITED MOVIE DETAILS
  const handleSaveEdit = async (e) => {
    e.preventDefault()

    if (!editingMovie || !token || !isAdmin) return

    try {
      setSavingEdit(true)
      setError('')

      const response = await fetch(
        `${MOVIES_URL}/${editingMovie._id}`,
        {
          method: 'PUT',
          headers: getAuthHeaders(true),
          body: JSON.stringify({
            title: editForm.title.trim(),
            description: editForm.description,
            genre: editForm.genre,
            releaseYear: Number(editForm.releaseYear),
            rating: Number(editForm.rating),
            poster: editForm.poster
          })
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Movie update failed')
      }

      setEditingMovie(null)

      alert('Movie updated successfully!')

      await fetchMovies()
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingEdit(false)
    }
  }

  // DELETE MOVIE
  const handleDelete = async (id) => {
    if (!token || !isAdmin) {
      alert('Only Admin can delete movies.')
      navigate('/login')
      return
    }

    if (!window.confirm('Are you sure you want to delete this movie?')) return

    try {
      const response = await fetch(`${MOVIES_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed')
      }

      alert('Movie deleted successfully!')
      await fetchMovies()
    } catch (err) {
      setError(err.message)
    }
  }

  // ADD TO WATCHLIST
  const handleAddToWatchlist = (movie) => {
    const savedMovies = JSON.parse(
      localStorage.getItem('cinescope_watchlist') || '[]'
    )

    const alreadyAdded = savedMovies.some(
      item => item._id === movie._id
    )

    if (alreadyAdded) {
      alert('Movie is already in your Watchlist!')
      return
    }

    const updatedMovies = [...savedMovies, movie]

    localStorage.setItem(
      'cinescope_watchlist',
      JSON.stringify(updatedMovies)
    )

    alert('Movie added to Watchlist successfully!')
  }

  const filteredMovies = movies.filter(movie => {
    const matchesSearch = movie.title
      ?.toLowerCase()
      .includes(search.toLowerCase())

    const matchesGenre =
      selectedGenre === 'All' || movie.genre === selectedGenre

    return matchesSearch && matchesGenre
  })

  if (selectedMovie) {
    return (
      <MovieDetails
        movie={selectedMovie}
        onBack={() => setSelectedMovie(null)}
      />
    )
  }

  return (
    <div className="container">

      <section className="hero">
        <p className="tagline">YOUR MOVIE WORLD</p>
        <h2>Explore Movies</h2>
        <p>Discover and manage your favourite movies.</p>
      </section>

      {isAdmin && (
        <section className="add-section">
          <h2>Add a Movie</h2>

          <form onSubmit={handleSubmit} className="movie-form">
            <input
              name="title"
              placeholder="Movie title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <input
              name="genre"
              placeholder="Genre"
              value={form.genre}
              onChange={handleChange}
              required
            />

            <input
              name="releaseYear"
              type="number"
              placeholder="Release year"
              value={form.releaseYear}
              onChange={handleChange}
              required
            />

            <input
              name="rating"
              type="number"
              step="0.1"
              min="0"
              max="10"
              placeholder="Rating (0-10)"
              value={form.rating}
              onChange={handleChange}
              required
            />

            <label className="poster-upload">
              Choose Movie Poster
              <input
                type="file"
                accept="image/*"
                onChange={handlePosterUpload}
              />
            </label>

            {form.poster && (
              <img
                src={getPosterUrl(form.poster)}
                alt="Selected Poster"
                className="poster-preview"
              />
            )}

            <textarea
              name="description"
              placeholder="Movie description"
              value={form.description}
              onChange={handleChange}
            />

            <button type="submit">+ Add Movie</button>
          </form>
        </section>
      )}

      <section className="movies-section">
        <div className="section-heading">
          <h2>All Movies</h2>
          <span>{movies.length} Movies</span>
        </div>

        <input
          className="search-input"
          placeholder="Search movies..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          className="genre-select"
          value={selectedGenre}
          onChange={e => setSelectedGenre(e.target.value)}
        >
          <option value="All">All Genres</option>

          {[...new Set(movies.map(m => m.genre).filter(Boolean))].map(genre => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>

        {loading && <p>Loading movies...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && filteredMovies.length === 0 && (
          <p>No movies found.</p>
        )}

        <div className="movie-grid">
          {filteredMovies.map(movie => (
            <article className="movie-card" key={movie._id}>
              {movie.poster ? (
                <img
                  src={getPosterUrl(movie.poster)}
                  alt={movie.title}
                />
              ) : (
                <div className="poster-placeholder">🎬</div>
              )}

              <div className="movie-info">
                <h3>{movie.title}</h3>
                <p>{movie.genre} • {movie.releaseYear}</p>
                <p>⭐ {movie.rating}/10</p>
                <p>{movie.description}</p>

                <button onClick={() => setSelectedMovie(movie)}>
                  View Details →
                </button>

                <button onClick={() => handleAddToWatchlist(movie)}>
                  ♡ Add to Watchlist
                </button>

                {isAdmin && (
                  <div className="movie-actions">
                    <button onClick={() => openEditModal(movie)}>
                      ✏️ Edit
                    </button>

                    <button onClick={() => handleDelete(movie._id)}>
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* EDIT MOVIE MODAL */}
      {editingMovie && (
        <div
          className="edit-modal-overlay"
          onClick={() => !savingEdit && setEditingMovie(null)}
        >
          <div
            className="edit-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="edit-modal-header">
              <div>
                <span>ADMIN CONTROL</span>
                <h2>Edit Movie</h2>
              </div>

              <button
                type="button"
                className="edit-close"
                onClick={() => setEditingMovie(null)}
                disabled={savingEdit}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="edit-movie-form">

              <label>Movie Title</label>
              <input
                name="title"
                value={editForm.title}
                onChange={handleEditChange}
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={editForm.description}
                onChange={handleEditChange}
                rows="4"
              />

              <label>Genre</label>
              <input
                name="genre"
                value={editForm.genre}
                onChange={handleEditChange}
                required
              />

              <div className="edit-form-row">
                <div>
                  <label>Release Year</label>
                  <input
                    name="releaseYear"
                    type="number"
                    value={editForm.releaseYear}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div>
                  <label>Rating (0-10)</label>
                  <input
                    name="rating"
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    value={editForm.rating}
                    onChange={handleEditChange}
                    required
                  />
                </div>
              </div>

              <label>Movie Poster</label>

              {editForm.poster && (
                <img
                  src={getPosterUrl(editForm.poster)}
                  alt="Movie poster preview"
                  className="edit-poster-preview"
                />
              )}

              <label className="poster-upload">
                Upload New Poster
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleEditPosterUpload}
                />
              </label>

              <div className="edit-modal-actions">
                <button
                  type="button"
                  className="cancel-edit"
                  onClick={() => setEditingMovie(null)}
                  disabled={savingEdit}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-edit"
                  disabled={savingEdit}
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Explore