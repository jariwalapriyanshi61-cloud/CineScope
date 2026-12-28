import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './EditUserProfile.css'

const API_URL = 'http://localhost:5000'

function EditUserProfile() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    bio: ''
  })

  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('cinescope_token')

    if (!token) {
      navigate('/login')
      return
    }

    fetch(`${API_URL}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(async response => {
        if (!response.ok) throw new Error('Unable to load profile')
        return response.json()
      })
      .then(data => {
        const user = data.user || data

        setForm({
          name: user.name || '',
          bio: user.bio || ''
        })

        if (user.profileImage) {
          setPreview(
            user.profileImage.startsWith('http')
              ? user.profileImage
              : `${API_URL}${user.profileImage}`
          )
        }
      })
      .catch(error => setMessage(error.message))
      .finally(() => setLoading(false))
  }, [navigate])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setMessage('Please select a valid image.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage('Image must be smaller than 10 MB.')
      return
    }

    setSelectedFile(file)
    setPreview(URL.createObjectURL(file))
    setMessage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const token = localStorage.getItem('cinescope_token')
    setSaving(true)
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed')
      }

      const updatedUser = data.user || data

      localStorage.setItem(
        'cinescope_user',
        JSON.stringify(updatedUser)
      )

      if (selectedFile) {
        const formData = new FormData()
        formData.append('profileImage', selectedFile)

        const imageResponse = await fetch(
          `${API_URL}/api/auth/profile-image`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: formData
          }
        )

        const imageData = await imageResponse.json()

        if (!imageResponse.ok) {
          throw new Error(
            imageData.message || 'Profile photo upload failed'
          )
        }

        localStorage.setItem(
          'cinescope_user',
          JSON.stringify(imageData.user)
        )
      }

      setMessage('Profile updated successfully!')
      setTimeout(() => navigate('/dashboard'), 1200)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="edit-profile-loading">Loading Profile...</div>
  }

  return (
    <div className="edit-profile-page">
      <div className="edit-profile-container">
        <span className="edit-profile-eyebrow">CINESCOPE ACCOUNT</span>
        <h1>Edit Your Profile</h1>
        <p className="edit-profile-subtitle">
          Update your personal information and profile photo.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="edit-profile-photo">
            {preview ? (
              <img src={preview} alt="Profile Preview" />
            ) : (
              <span>{form.name.charAt(0).toUpperCase() || 'U'}</span>
            )}
          </div>

          <label className="edit-photo-label">
            Choose Profile Photo
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
          </label>

          <label>Your Name</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>About You</label>
          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            placeholder="Write something about yourself..."
            rows="4"
          />

          {message && (
            <p className="edit-profile-message">{message}</p>
          )}

          <div className="edit-profile-actions">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              className="edit-cancel-btn"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditUserProfile