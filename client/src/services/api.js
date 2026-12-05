const base = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export async function api(path, { token, body, method = 'GET', signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = 'Bearer ' + token
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(base + path, { method, headers, body: JSON.stringify(body), signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError('Could not reach the SkillBridge API. Check your connection and try again.', 0)
  }

  const result = await response.json().catch(() => null)
  if (!response.ok || result?.success !== true) {
    throw new ApiError(result?.message || 'The API returned an unexpected response.', response.status)
  }
  return result.data
}
