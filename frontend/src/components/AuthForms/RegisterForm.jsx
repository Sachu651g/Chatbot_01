import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authApi } from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'
import './AuthForms.css'

export default function RegisterForm() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function validatePassword(value) {
    if (value.length > 0 && value.length < 8) {
      setPasswordError('Password must be at least 8 characters.')
    } else {
      setPasswordError('')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await authApi.register(email, password)
      const loginRes = await authApi.login(email, password)
      login(loginRes.data.token)
      navigate('/chat')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__brand">
        <div className="auth-form__brand-icon">J</div>
        <span className="auth-form__brand-name">Jarva</span>
      </div>
      <h2 className="auth-form__title">Create Account</h2>

      {error && (
        <div className="auth-form__error" role="alert">
          {error}
        </div>
      )}

      <label className="auth-form__label" htmlFor="register-email">Email</label>
      <input
        id="register-email"
        className="auth-form__input"
        type="email"
        aria-label="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />

      <label className="auth-form__label" htmlFor="register-password">Password</label>
      <input
        id="register-password"
        className="auth-form__input"
        type="password"
        aria-label="Password"
        value={password}
        onChange={(e) => { setPassword(e.target.value); validatePassword(e.target.value) }}
        required
        autoComplete="new-password"
      />
      {passwordError && (
        <p className="auth-form__field-error" role="alert">{passwordError}</p>
      )}

      <button
        className="auth-form__submit"
        type="submit"
        aria-label="Create your account"
        disabled={loading}
      >
        {loading ? 'Creating account…' : 'Register'}
      </button>

      <p className="auth-form__link">
        Already have an account?{' '}
        <Link to="/login">Sign in</Link>
      </p>
    </form>
  )
}
