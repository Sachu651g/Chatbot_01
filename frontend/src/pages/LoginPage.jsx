import LoginForm from '../components/AuthForms/LoginForm.jsx'
import '../components/AuthForms/AuthForms.css'

export default function LoginPage() {
  return (
    <div className="auth-page">
      <div className="auth-page__orb auth-page__orb--1" />
      <div className="auth-page__orb auth-page__orb--2" />
      <LoginForm />
    </div>
  )
}
