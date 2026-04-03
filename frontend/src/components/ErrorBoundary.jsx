import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '100vh', gap: '16px',
          background: 'var(--bg-primary)', color: 'var(--text-primary)'
        }}>
          <h2>Something went wrong</h2>
          <p style={{ color: 'var(--text-secondary)' }}>An unexpected error occurred.</p>
          <button
            aria-label="Retry"
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 24px', background: 'var(--accent)', color: '#fff',
              border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '1rem'
            }}
          >
            Retry
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
