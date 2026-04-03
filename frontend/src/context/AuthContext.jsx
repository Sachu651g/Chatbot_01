import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { setToken, clearToken } from '../api/client.js'
import axios from 'axios'

const AuthContext = createContext(null)
const TOKEN_KEY = 'jarva_token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const refreshTimerRef = useRef(null)

  function scheduleRefresh(token) {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current)
    // Refresh 2 minutes before the 15-min access token expires
    refreshTimerRef.current = setTimeout(async () => {
      try {
        const res = await axios.post('/api/auth/refresh', {}, { withCredentials: true })
        const newToken = res.data.token
        localStorage.setItem(TOKEN_KEY, newToken)
        setToken(newToken)
        scheduleRefresh(newToken)
      } catch {
        // Refresh token expired — force logout
        logout()
      }
    }, 13 * 60 * 1000) // 13 minutes
  }

  // On mount: restore token from localStorage and validate
  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY)
    if (!stored) { setLoading(false); return }

    setToken(stored)
    axios.get('/api/auth/me', {
      headers: { Authorization: `Bearer ${stored}` }
    }).then((res) => {
      setUser({ id: res.data.id, email: res.data.email })
      scheduleRefresh(stored)
      setLoading(false)
    }).catch(async () => {
      // Access token expired — try refresh
      try {
        const res = await axios.post('/api/auth/refresh', {}, { withCredentials: true })
        const newToken = res.data.token
        localStorage.setItem(TOKEN_KEY, newToken)
        setToken(newToken)
        const me = await axios.get('/api/auth/me', { headers: { Authorization: `Bearer ${newToken}` } })
        setUser({ id: me.data.id, email: me.data.email })
        scheduleRefresh(newToken)
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        clearToken()
      }
      setLoading(false)
    })

    return () => { if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current) }
  }, [])

  function login(token) {
    localStorage.setItem(TOKEN_KEY, token)
    setToken(token)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      setUser({ id: payload.sub, email: payload.email })
    } catch { setUser({}) }
    scheduleRefresh(token)
  }

  function logout() {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current)
    localStorage.removeItem(TOKEN_KEY)
    clearToken()
    setUser(null)
    axios.post('/api/auth/logout', {}, { withCredentials: true }).catch(() => {})
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
