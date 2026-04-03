import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authApi } from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'
import './AuthForms.css'

export default function LoginForm() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authApi.login(email, password)
      login(res.data.token)
      navigate('/chat')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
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
      <h2 className="auth-form__title">Welcome back</h2>

      {error && (
        <div className="auth-form__error" role="alert">
          {error}
        </div>
      )}

      <label className="auth-form__label" htmlFor="login-email">Email</label>
      <input
        id="login-email"
        className="auth-form__input"
        type="email"
        aria-label="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />

      <label className="auth-form__label" htmlFor="login-password">Password</label>
      <input
        id="login-password"
        className="auth-form__input"
        type="password"
        aria-label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="current-password"
      />

      <button
        className="auth-form__submit"
        type="submit"
        aria-label="Sign in to your account"
        disabled={loading}
      >
        {loading ? 'Signing in…' : 'Sign In'}
      </button>

      <p className="auth-form__link">
        Don't have an account?{' '}
        <Link to="/register">Register</Link>
      </p>
    </form>
  )
}
