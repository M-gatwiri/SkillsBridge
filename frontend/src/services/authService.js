import axios from 'axios'
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' })

export const login = async (credentials) => {
  const { data } = await api.post('/auth/login', credentials)
  localStorage.setItem('skillbridge_token', data.data.token)
  return data.data.user
}

export const register = async (payload) => {
  const { data } = await api.post('/auth/register', payload)
  return data.data.user
}

export const getMe = async () => {
  const token = localStorage.getItem('skillbridge_token')
  const { data } = await api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
  return data.data.user
}

export const logout = () => localStorage.removeItem('skillbridge_token')
