import { useNavigate } from 'react-router-dom'
import './LandingPage.css'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <main className="landing" aria-label="Jarva AI landing page">
      <div className="landing__grid" />
      <div className="landing__orb landing__orb--1" />
      <div className="landing__orb landing__orb--2" />
      <div className="landing__orb landing__orb--3" />

      <div className="landing__logo" aria-hidden="true">
        <div className="landing__j-logo">J</div>
      </div>

      <p className="landing__subtitle">Next-Gen AI Assistant</p>
      <h1 className="landing__title">JARVA</h1>
      <p className="landing__tagline">
        Generative intelligence for every task — code, research, analysis, and beyond.
      </p>

      <div className="landing__actions">
        <button className="landing__btn landing__btn--primary" onClick={() => navigate('/login')}>
          Sign In
        </button>
        <button className="landing__btn landing__btn--outline" onClick={() => navigate('/register')}>
          Register
        </button>
      </div>

      <button className="landing__guest-link" onClick={() => navigate('/chat?guest=true')}>
        Try without signing in →
      </button>
    </main>
  )
}
