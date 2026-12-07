export const roleDashboard = (role) => ({
  learner: '/learner/dashboard',
  mentor: '/mentor/dashboard',
  employer: '/employer/dashboard',
}[role] || '/')
