import axios from 'axios'

export const apiClient = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' })
apiClient.interceptors.request.use(config => {
  const token = sessionStorage.getItem('skillbridge_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export async function request(path, { method = 'GET', body, signal, params } = {}) {
  try {
    const { data } = await apiClient.request({ url: path, method, data: body, signal, params })
    if (data?.success !== true || !data.data) throw new Error('The API returned an unexpected response.')
    return data.data
  } catch (error) {
    if (error.response) throw new Error(error.response.data?.message || 'The request could not be completed.', { cause: error })
    if (error.name === 'CanceledError') throw error
    throw new Error('Could not reach SkillBridge. Check your connection and try again.', { cause: error })
  }
}
