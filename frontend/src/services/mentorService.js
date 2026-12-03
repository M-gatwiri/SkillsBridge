import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('skillbridge_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const getMentors = async (filters = {}) => {
  const { data } = await api.get('/profiles/mentors', { params: filters })
  return data.data.mentors
}

export const getMentorMatches = async (filters = {}) => {
  const { data } = await api.get('/profiles/mentors/matches/me', { params: filters })
  return data.data.matches
}

export const getMentor = async (id) => {
  const { data } = await api.get(`/profiles/mentors/${id}`)
  return data.data.profile
}
