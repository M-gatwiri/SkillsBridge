import { api } from './api.js'

export const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert']

export function loadAssessment(token, signal) {
  return Promise.all([
    api('/skills', { token, signal }),
    api('/users/me/skills', { token, signal }),
  ]).then(([catalogue, assessment]) => ({ catalogue: catalogue.skills, entries: assessment.skills }))
}
