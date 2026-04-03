import axios from 'axios'

// In-memory token store (set by AuthContext)
let _token = null
export const setToken = (t) => { _token = t }
export const clearToken = () => { _token = null }
export const getToken = () => _token

const api = axios.create({ baseURL: '/api', withCredentials: true })
api.interceptors.request.use((config) => {
  if (_token) config.headers.Authorization = `Bearer ${_token}`
  return config
})

export const authApi = {
  register: (email, password) => api.post('/auth/register', { email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
}

export const conversationsApi = {
  list: (page = 1) => api.get('/conversations', { params: { page } }),
  create: (title) => api.post('/conversations', { title }),
  rename: (id, title) => api.patch(`/conversations/${id}`, { title }),
  delete: (id) => api.delete(`/conversations/${id}`),
}

export const messagesApi = {
  list: (conversationId, page = 1) => api.get(`/conversations/${conversationId}/messages`, { params: { page } }),
}

export default api
