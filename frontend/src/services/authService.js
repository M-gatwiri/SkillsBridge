import { request } from './api'
export async function login(credentials) { const data = await request('/auth/login', { method: 'POST', body: credentials }); if (!data.token || !data.user?.id || !data.user?.role) throw new Error('The sign-in response was incomplete.'); sessionStorage.setItem('skillbridge_token', data.token); return data.user }
export async function register(payload) { return (await request('/auth/register', { method: 'POST', body: payload })).user }
export async function getMe() { return (await request('/auth/me')).user }
export function logout() { sessionStorage.removeItem('skillbridge_token') }
export function hasSession() { return Boolean(sessionStorage.getItem('skillbridge_token')) }
