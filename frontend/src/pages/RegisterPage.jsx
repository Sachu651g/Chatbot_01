import RegisterForm from '../components/AuthForms/RegisterForm.jsx'
import '../components/AuthForms/AuthForms.css'

export default function RegisterPage() {
  return (
    <div className="auth-page">
      <div className="auth-page__orb auth-page__orb--1" />
      <div className="auth-page__orb auth-page__orb--2" />
      <RegisterForm />
    </div>
  )
}
