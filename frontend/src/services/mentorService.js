import { request } from './api'
export const getMentors = async params => (await request('/profiles/mentors', { params })).mentors || []
export const getMentorMatches = async params => (await request('/profiles/mentors/matches/me', { params: { skills: params?.skills || params?.skill || '' } })).matches || []
export const getMentor = async id => (await request(`/profiles/mentors/${id}`)).profile
