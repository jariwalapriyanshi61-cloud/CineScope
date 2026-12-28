import { useEffect, useRef, useState } from 'react'
import './AdminProfile.css'

const API_URL = 'http://localhost:5000'

function AdminProfile() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    bio: '',
    profileImage: ''
  })

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewImage, setPreviewImage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })

  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const fileInputRef = useRef(null)
  const token = localStorage.getItem('cinescope_token')

  const getImageUrl = (image) => {
    if (!image) return ''

    return image.startsWith('http')
      ? image
      : `${API_URL}${image}`
  }

  // FETCH ADMIN PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load profile')
        }

        const user = data.user

        setProfile({
          name: user.name || '',
          email: user.email || '',
          bio: user.bio || '',
          profileImage: user.profileImage || ''
        })

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchProfile()
    } else {
      setError('Please login again.')
      setLoading(false)
    }
  }, [token])

  // UPDATE LOCAL STORAGE
  const updateLocalUser = (user) => {
    const savedUser = JSON.parse(
      localStorage.getItem('cinescope_user') || '{}'
    )

    localStorage.setItem(
      'cinescope_user',
      JSON.stringify({
        ...savedUser,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio
      })
    )

    window.dispatchEvent(new Event('cinescopeAuthChanged'))
  }

  // INPUT CHANGE
  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    })
  }

  // SELECT PHOTO
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]

    setMessage('')
    setError('')
    setPreviewImage('')

    if (!file) {
      setSelectedFile(null)
      return
    }

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      e.target.value = ''
      setSelectedFile(null)
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10 MB.')
      e.target.value = ''
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
    setPreviewImage(URL.createObjectURL(file))
  }

  // UPLOAD PROFILE PHOTO
  const handlePhotoUpload = async () => {
    if (!selectedFile) {
      setError('Please choose a photo first.')
      return
    }

    setUploading(true)
    setMessage('')
    setError('')

    try {
      const formData = new FormData()

      formData.append('profileImage', selectedFile)

      const response = await fetch(
        `${API_URL}/api/auth/profile-image`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const responseText = await response.text()
      let data

      try {
        data = JSON.parse(responseText)
      } catch {
        throw new Error(
          `Server returned HTML instead of JSON. HTTP Status: ${response.status}.`
        )
      }

      if (!response.ok) {
        throw new Error(data.message || 'Photo upload failed.')
      }

      setProfile({
        name: data.user.name || '',
        email: data.user.email || '',
        bio: data.user.bio || '',
        profileImage: data.user.profileImage || ''
      })

      updateLocalUser(data.user)

      setSelectedFile(null)
      setPreviewImage('')

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      setMessage('Profile photo uploaded successfully!')

    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  // SAVE PROFILE
  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        `${API_URL}/api/auth/profile`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: profile.name,
            bio: profile.bio,
            profileImage: profile.profileImage
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed')
      }

      setProfile({
        name: data.user.name || '',
        email: data.user.email || '',
        bio: data.user.bio || '',
        profileImage: data.user.profileImage || ''
      })

      updateLocalUser(data.user)

      setMessage('Profile updated successfully!')

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // CHANGE PASSWORD
  const handlePasswordChange = async (e) => {
    e.preventDefault()

    setPasswordMessage('')
    setPasswordError('')

    if (passwordData.newPassword.length < 6) {
      setPasswordError(
        'New password must be at least 6 characters.'
      )
      return
    }

    if (
      passwordData.newPassword !==
      passwordData.confirmPassword
    ) {
      setPasswordError('New passwords do not match!')
      return
    }

    if (
      passwordData.currentPassword ===
      passwordData.newPassword
    ) {
      setPasswordError(
        'New password must be different from current password.'
      )
      return
    }

    setChangingPassword(true)

    try {
      const response = await fetch(
        `${API_URL}/api/auth/change-password`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Password change failed.'
        )
      }

      setPasswordMessage(
        'Password changed successfully!'
      )

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })

    } catch (err) {
      setPasswordError(err.message)
    } finally {
      setChangingPassword(false)
    }
  }

  // TOGGLE PASSWORD VISIBILITY
  const togglePassword = (field) => {
    setShowPasswords({
      ...showPasswords,
      [field]: !showPasswords[field]
    })
  }

  if (loading) {
    return (
      <div className="admin-profile-loading">
        Loading profile...
      </div>
    )
  }

  return (
    <div className="admin-profile-page">

      <div className="profile-page-heading">
        <div>
          <span className="profile-eyebrow">
            ACCOUNT SETTINGS
          </span>

          <h1>My Profile</h1>

          <p>
            Manage your administrator account information.
          </p>
        </div>

        <span className="profile-status">
          ● Administrator
        </span>
      </div>

      <div className="profile-card">

        {/* PROFILE HEADER */}

        <div className="profile-card-top">

          <div className="profile-avatar">
            {previewImage || profile.profileImage ? (
              <img
                src={
                  previewImage ||
                  getImageUrl(profile.profileImage)
                }
                alt="Admin profile"
              />
            ) : (
              <span>
                {profile.name.charAt(0).toUpperCase() || 'A'}
              </span>
            )}
          </div>

          <div>
            <h2>{profile.name || 'Administrator'}</h2>
            <p>{profile.email}</p>

            <span className="profile-role">
              ADMIN ACCOUNT
            </span>
          </div>

        </div>

        {/* PROFILE PHOTO UPLOAD */}

        <div className="profile-photo-section">

          <h3>Profile Photo</h3>

          <p>
            Choose a photo from your laptop (maximum 10 MB).
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="profile-file-input"
          />

          <div className="profile-photo-actions">

            <button
              type="button"
              className="profile-choose-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose Photo
            </button>

            <button
              type="button"
              className="profile-upload-btn"
              onClick={handlePhotoUpload}
              disabled={!selectedFile || uploading}
            >
              {uploading ? 'Uploading...' : 'Upload Photo'}
            </button>

          </div>

          {selectedFile && (
            <p className="profile-file-name">
              Selected: {selectedFile.name}
            </p>
          )}

        </div>

        {/* PERSONAL INFORMATION */}

        <form
          onSubmit={handleSubmit}
          className="profile-form"
        >

          <h3>Personal Information</h3>

          <div className="profile-field">
            <label>Full Name</label>

            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="profile-field">
            <label>Email Address</label>

            <input
              type="email"
              value={profile.email}
              readOnly
            />

            <small>
              Email address cannot be changed here.
            </small>
          </div>

          <div className="profile-field">
            <label>About Me</label>

            <textarea
              name="bio"
              value={profile.bio}
              onChange={handleChange}
              placeholder="Write something about yourself..."
              rows="4"
            />
          </div>

          {message && (
            <div className="profile-success">
              {message}
            </div>
          )}

          {error && (
            <div className="profile-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="profile-save-btn"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

        </form>

        {/* CHANGE PASSWORD */}

        <form
          className="change-password-section"
          onSubmit={handlePasswordChange}
        >

          <h3>Change Password</h3>

          <p className="change-password-description">
            Update your account password to keep your administrator account secure.
          </p>

          {[
            {
              key: 'currentPassword',
              label: 'Current Password',
              type: 'current'
            },
            {
              key: 'newPassword',
              label: 'New Password',
              type: 'new'
            },
            {
              key: 'confirmPassword',
              label: 'Confirm New Password',
              type: 'confirm'
            }
          ].map((field) => (
            <div
              className="password-field"
              key={field.key}
            >

              <label>{field.label}</label>

              <div className="password-input-wrapper">

                <input
                  type={
                    showPasswords[field.type]
                      ? 'text'
                      : 'password'
                  }
                  value={passwordData[field.key]}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      [field.key]: e.target.value
                    })
                  }
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  required
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => togglePassword(field.type)}
                >
                  {showPasswords[field.type]
                    ? 'Hide'
                    : 'Show'}
                </button>

              </div>

            </div>
          ))}

          {passwordMessage && (
            <div className="profile-success">
              {passwordMessage}
            </div>
          )}

          {passwordError && (
            <div className="profile-error">
              {passwordError}
            </div>
          )}

          <button
            type="submit"
            className="change-password-btn"
            disabled={changingPassword}
          >
            {changingPassword
              ? 'Updating...'
              : 'Update Password'}
          </button>

        </form>

      </div>
    </div>
  )
}

export default AdminProfile