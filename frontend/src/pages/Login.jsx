import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

const API_URL = 'http://localhost:5000'

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)

      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Login failed!')
        return
      }

      localStorage.setItem('cinescope_token', data.token)
      alert('Your Login Role: ' + data.user.role)
      localStorage.setItem('cinescope_user', JSON.stringify(data.user))

      window.dispatchEvent(new Event('cinescopeAuthChanged'))

      alert(`Welcome ${data.user.name}!`)
      navigate('/')

    } catch (error) {
      alert('Server connection failed!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <Link to="/" className="login-brand">
          🎬 Cine<span>Scope</span>
        </Link>

        <div className="login-heading">
          <span>WELCOME BACK</span>
          <h1>Sign In</h1>
          <p>Login to continue your movie experience.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In →'}
          </button>
        </form>

        <p className="login-switch">
          Don't have an account? <Link to="/signup">Create Account</Link>
        </p>

        <button
          className="back-home"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>

      </div>
    </div>
  )
}

export default Login