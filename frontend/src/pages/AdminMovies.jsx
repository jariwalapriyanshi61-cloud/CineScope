import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:5000'

const initialForm = {
  title: '',
  description: '',
  genre: '',
  releaseYear: '',
  poster: '',
  rating: ''
}

function AdminMovies() {
  const navigate = useNavigate()
  const token = localStorage.getItem('cinescope_token')

  const [movies, setMovies] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }

  const readResponse = async (response) => {
    const text = await response.text()

    try {
      return text ? JSON.parse(text) : {}
    } catch {
      throw new Error('Server returned an invalid response.')
    }
  }

  const loadMovies = async () => {
    const response = await fetch(`${API}/api/movies`)
    const data = await readResponse(response)

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load movies')
    }

    setMovies(Array.isArray(data) ? data : [])
  }

  useEffect(() => {
    const user = JSON.parse(
      localStorage.getItem('cinescope_user') || 'null'
    )

    if (!token || user?.role !== 'admin') {
      navigate('/login')
      return
    }

    loadMovies()
      .catch(error => alert(error.message))
      .finally(() => setLoading(false))
  }, [navigate, token])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  // UPLOAD POSTER FROM COMPUTER
  const uploadPoster = async (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      e.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Image size must be below 10 MB.')
      e.target.value = ''
      return
    }

    try {
      setUploading(true)

      const formData = new FormData()
      formData.append('poster', file)

      const response = await fetch(`${API}/api/upload-poster`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Poster upload failed.')
      }

      setForm(prev => ({
        ...prev,
        poster: data.poster
      }))

      alert('Poster uploaded successfully!')

    } catch (error) {
      alert(error.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  // ADD OR UPDATE MOVIE
  const saveMovie = async (e) => {
    e.preventDefault()

    if (uploading) {
      alert('Please wait until poster upload finishes.')
      return
    }

    try {
      const response = await fetch(
        editingId
          ? `${API}/api/movies/${editingId}`
          : `${API}/api/movies`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers,
          body: JSON.stringify({
            ...form,
            releaseYear: Number(form.releaseYear),
            rating: Number(form.rating)
          })
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Movie save failed.')
      }

      alert(editingId ? 'Movie updated!' : 'Movie added!')

      setForm(initialForm)
      setEditingId(null)
      setShowForm(false)

      await loadMovies()

    } catch (error) {
      alert(error.message)
    }
  }

  // EDIT MOVIE
  const editMovie = (movie) => {
    setForm({
      title: movie.title || '',
      description: movie.description || '',
      genre: movie.genre || '',
      releaseYear: movie.releaseYear || '',
      poster: movie.poster || '',
      rating: movie.rating ?? ''
    })

    setEditingId(movie._id)
    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // DELETE MOVIE
  const deleteMovie = async (id) => {
    if (!window.confirm('Are you sure you want to delete this movie?')) {
      return
    }

    try {
      const response = await fetch(`${API}/api/movies/${id}`, {
        method: 'DELETE',
        headers
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed.')
      }

      alert('Movie deleted successfully!')
      await loadMovies()

    } catch (error) {
      alert(error.message)
    }
  }

  const cancelForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setShowForm(false)
  }

  const filteredMovies = movies.filter(movie =>
    `${movie.title} ${movie.genre}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const card = {
    background: '#19162b',
    padding: 22,
    borderRadius: 15,
    border: '1px solid #302a48'
  }

  const field = {
    width: '100%',
    padding: 12,
    marginTop: 7,
    marginBottom: 16,
    background: '#100e1c',
    color: 'white',
    border: '1px solid #39334f',
    borderRadius: 8,
    boxSizing: 'border-box'
  }

  const button = {
    padding: '11px 18px',
    background: '#8b5cf6',
    color: 'white',
    border: 0,
    borderRadius: 8,
    cursor: 'pointer'
  }

  const posterUrl = (poster) => {
    if (!poster) return ''

    return poster.startsWith('http')
      ? poster
      : `${API}${poster}`
  }

  if (loading) {
    return (
      <h2 style={{ color: 'white', padding: 40 }}>
        Loading Movies...
      </h2>
    )
  }

  return (
    <div style={{
      minHeight: '85vh',
      background: '#0c0a16',
      color: 'white',
      padding: '35px 4%',
      fontFamily: 'DM Sans, sans-serif'
    }}>

      <h1>Movie Management</h1>

      <p style={{ color: '#9691aa', marginTop: 8 }}>
        Add, edit, delete and manage all CineScope movies.
      </p>

      {/* STATISTICS */}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
        gap: 18,
        marginTop: 30
      }}>

        <div style={card}>
          <p style={{ color: '#a78bfa' }}>Total Movies</p>
          <h1>{movies.length}</h1>
        </div>

        <div style={card}>
          <p style={{ color: '#a78bfa' }}>Movie Genres</p>
          <h1>
            {new Set(movies.map(movie => movie.genre)).size}
          </h1>
        </div>

      </div>

      {/* MOVIE MANAGEMENT */}

      <section style={{ ...card, marginTop: 30 }}>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12
        }}>

          <h2>All Movies</h2>

          <button
            style={button}
            onClick={() => {
              if (showForm && !editingId) {
                cancelForm()
              } else {
                cancelForm()
                setShowForm(true)
              }
            }}
          >
            + Add Movie
          </button>

        </div>

        {/* ADD / EDIT FORM */}

        {showForm && (

          <form
            onSubmit={saveMovie}
            style={{
              background: '#100e1c',
              padding: 20,
              borderRadius: 12,
              marginTop: 22
            }}
          >

            <h3>
              {editingId ? 'Edit Movie' : 'Add New Movie'}
            </h3>

            <label>Movie Title</label>

            <input
              required
              name="title"
              style={field}
              value={form.title}
              onChange={handleChange}
            />

            <label>Description</label>

            <textarea
              required
              name="description"
              style={{ ...field, minHeight: 90 }}
              value={form.description}
              onChange={handleChange}
            />

            <label>Genre</label>

            <input
              required
              name="genre"
              style={field}
              placeholder="Action, Comedy, Drama..."
              value={form.genre}
              onChange={handleChange}
            />

            <label>Release Year</label>

            <input
              required
              name="releaseYear"
              type="number"
              min="1888"
              max="2100"
              style={field}
              value={form.releaseYear}
              onChange={handleChange}
            />

            {/* POSTER UPLOAD */}

            <h3 style={{ color: '#a78bfa' }}>
              Movie Poster
            </h3>

            <label>Upload From Computer</label>

            <input
              type="file"
              accept="image/*"
              onChange={uploadPoster}
              style={field}
              disabled={uploading}
            />

            {uploading && (
              <p style={{ color: '#a78bfa' }}>
                Uploading poster...
              </p>
            )}

            <p style={{
              color: '#9691aa',
              fontSize: 13,
              marginBottom: 12
            }}>
              Or paste an image URL below.
            </p>

            <label>Poster Image URL</label>

            <input
              name="poster"
              style={field}
              placeholder="https://example.com/poster.jpg"
              value={form.poster}
              onChange={handleChange}
            />

            {/* POSTER PREVIEW */}

            {form.poster && (
              <div style={{ marginBottom: 20 }}>

                <p>Poster Preview</p>

                <img
                  src={posterUrl(form.poster)}
                  alt="Movie Poster Preview"
                  style={{
                    width: 130,
                    height: 180,
                    objectFit: 'cover',
                    borderRadius: 10,
                    border: '2px solid #8b5cf6'
                  }}
                  onError={e => {
                    e.currentTarget.style.display = 'none'
                  }}
                />

              </div>
            )}

            <label>Rating (0–10)</label>

            <input
              required
              name="rating"
              type="number"
              min="0"
              max="10"
              step="0.1"
              style={field}
              value={form.rating}
              onChange={handleChange}
            />

            <button
              type="submit"
              style={{
                ...button,
                opacity: uploading ? 0.5 : 1
              }}
              disabled={uploading}
            >
              {editingId ? 'Update Movie' : 'Save Movie'}
            </button>

            <button
              type="button"
              style={{
                ...button,
                background: '#39334f',
                marginLeft: 10
              }}
              onClick={cancelForm}
            >
              Cancel
            </button>

          </form>
        )}

        {/* SEARCH */}

        <input
          placeholder="Search movies..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            ...field,
            marginTop: 22
          }}
        />

        {/* MOVIE TABLE */}

        <div style={{ overflowX: 'auto' }}>

          <table style={{
            width: '100%',
            minWidth: 650,
            borderCollapse: 'collapse',
            textAlign: 'left'
          }}>

            <thead>
              <tr style={{ color: '#a78bfa' }}>

                {[
                  'Poster',
                  'Movie',
                  'Genre',
                  'Year',
                  'Rating',
                  'Actions'
                ].map(item => (
                  <th key={item} style={{ padding: 12 }}>
                    {item}
                  </th>
                ))}

              </tr>
            </thead>

            <tbody>

              {filteredMovies.map(movie => (

                <tr
                  key={movie._id}
                  style={{
                    borderTop: '1px solid #302a48'
                  }}
                >

                  <td style={{ padding: 10 }}>

                    {movie.poster ? (
                      <img
                        src={posterUrl(movie.poster)}
                        alt={movie.title}
                        style={{
                          width: 48,
                          height: 65,
                          objectFit: 'cover',
                          borderRadius: 6
                        }}
                      />
                    ) : '—'}

                  </td>

                  <td style={{ padding: 10 }}>
                    {movie.title}
                  </td>

                  <td style={{ padding: 10 }}>
                    {movie.genre}
                  </td>

                  <td style={{ padding: 10 }}>
                    {movie.releaseYear}
                  </td>

                  <td style={{ padding: 10 }}>
                    ⭐ {movie.rating}
                  </td>

                  <td style={{
                    padding: 10,
                    whiteSpace: 'nowrap'
                  }}>

                    <button
                      style={button}
                      onClick={() => editMovie(movie)}
                    >
                      Edit
                    </button>

                    <button
                      style={{
                        ...button,
                        background: '#dc3545',
                        marginLeft: 7
                      }}
                      onClick={() => deleteMovie(movie._id)}
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredMovies.length === 0 && (
            <p style={{
              padding: 20,
              color: '#9691aa'
            }}>
              No movies found.
            </p>
          )}

        </div>

      </section>

    </div>
  )
}

export default AdminMovies