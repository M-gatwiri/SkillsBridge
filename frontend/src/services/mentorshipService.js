import axios from 'axios'
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' })
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('skillbridge_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const createMentorshipRequest = (payload) => api.post('/mentorship/requests', payload).then(({ data }) => data.data.request)
export const getMentorshipRequests = () => api.get('/mentorship/requests').then(({ data }) => data.data.requests)
export const respondToRequest = (id, status) => api.patch(`/mentorship/requests/${id}/respond`, { status }).then(({ data }) => data.data.request)
export const cancelRequest = (id) => api.patch(`/mentorship/requests/${id}/cancel`).then(({ data }) => data.data.request)
export const getSessions = () => api.get('/mentorship/sessions').then(({ data }) => data.data.sessions)
export const scheduleSession = (requestId, payload) => api.post(`/mentorship/requests/${requestId}/sessions`, payload).then(({ data }) => data.data.session)
