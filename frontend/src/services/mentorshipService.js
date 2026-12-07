import { request } from './api'
export const createMentorshipRequest = payload => request('/mentorships/requests', { method: 'POST', body: payload }).then(data => data.request)
export const getMentorshipRequests = () => request('/mentorships/requests').then(data => data.requests || [])
export const respondToRequest = (id, status) => request(`/mentorships/requests/${id}/respond`, { method: 'PATCH', body: { status } }).then(data => data.request)
export const cancelRequest = id => request(`/mentorships/requests/${id}/cancel`, { method: 'PATCH' }).then(data => data.request)
export const getSessions = () => request('/mentorships/sessions').then(data => data.sessions || [])
export const scheduleSession = (id, payload) => request(`/mentorships/requests/${id}/sessions`, { method: 'POST', body: payload }).then(data => data.session)
