import axios from 'axios'
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' })
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('skillbridge_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const getNotifications = () => api.get('/notifications').then(({ data }) => data.data.notifications)
export const markNotificationRead = (id) => api.patch(`/notifications/${id}/read`).then(({ data }) => data.data.notification)
export const markAllNotificationsRead = () => api.patch('/notifications/read-all')
