import { useEffect, useState, useSyncExternalStore } from 'react'
import LearnerLayout, { PageHeading } from './layouts/LearnerLayout.jsx'
import AuthPage from './pages/AuthPage.jsx'
import Overview from './pages/Overview.jsx'
import { api, ApiError } from './services/api.js'

import ProfilePage from './pages/ProfilePage.jsx'

import AssessmentPage from './pages/AssessmentPage.jsx'

import RoadmapPage from './pages/RoadmapPage.jsx'

import ResourcesPage from './pages/ResourcesPage.jsx'

import OpportunitiesPage from './pages/OpportunitiesPage.jsx'

import ApplicationsPage from './pages/ApplicationsPage.jsx'

function subscribe(listener) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

function getPath() {
  return window.location.hash.slice(1).split('?')[0] || '/'
}

const pages = { '/': Overview, '/applications': ApplicationsPage, '/opportunities': OpportunitiesPage, '/resources': ResourcesPage, '/roadmap': RoadmapPage, '/assessment': AssessmentPage, '/profile': ProfilePage }
const tokenKey = 'skillsbridge.session'

export default function App() {
  const path = useSyncExternalStore(subscribe, getPath)
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey))
  const [user, setUser] = useState(null)
  const [sessionError, setSessionError] = useState('')
  const [registered, setRegistered] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!token) return
    const request = new AbortController()
    api('/auth/me', { token, signal: request.signal }).then(({ user }) => {
      setUser(user)
    }).catch(error => {
      if (request.signal.aborted) return
      if (error instanceof ApiError && [401, 403].includes(error.status)) {
        sessionStorage.removeItem(tokenKey)
        setToken(null)
        setUser(null)
      } else {
        setSessionError(error.message)
      }
    })
    return () => request.abort()
  }, [token])

  async function login(input) {
    const data = await api('/auth/login', { method: 'POST', body: input })
    sessionStorage.setItem(tokenKey, data.token)
    setSessionError('')
    setToken(data.token)
    setUser(data.user)
    setRegistered(false)
    window.location.hash = '/'
  }

  async function register(input) {
    await api('/auth/register', { method: 'POST', body: input })
    setRegistered(true)
    window.location.hash = '/login'
  }

  function logout() {
    sessionStorage.removeItem(tokenKey)
    setToken(null)
    setUser(null)
    setSessionError('')
    window.location.hash = '/login'
  }

  const isAuth = path === '/login' || path === '/register'
  const Page = pages[path]
  const account = token
    ? <div className="flex items-center gap-3"><span className="text-sm font-semibold">{user?.name}</span><button className="button-secondary" onClick={logout}>Log out</button></div>
    : <a className="button-secondary" href="#/login">Log in</a>
  let content = <PageHeading title="Page unavailable"><a className="text-link" href="#/">Return to overview</a></PageHeading>
  if (isAuth) {
    content = user ? <PageHeading title="You are signed in"><a className="text-link" href="#/">Go to overview</a></PageHeading>
      : <AuthPage key={path} register={path === '/register'} registered={path === '/login' && registered} onSubmit={path === '/register' ? register : login} />
  } else if (path === '/') {
    content = <Overview key={user?.id || "guest"} user={user} query={query} token={user?.role === "learner" ? token : null} />
  } else if (Page && token && !user) {
    content = sessionError ? <p role="alert" className="error">{sessionError} <button className="text-link" onClick={() => window.location.reload()}>Retry</button></p>
      : <p role="status">Checking your session…</p>
  } else if (Page && user?.role === 'learner') {
    content = <Page key={user.id} token={token} user={user} />
  } else if (Page) {
    content = <PageHeading title={user ? 'Learner account required' : 'Log in to continue'}>
      {!user && <a className="text-link" href="#/login">Go to login</a>}
    </PageHeading>
  }
  return <LearnerLayout path={path} account={account} user={user} query={query} setQuery={setQuery}>{content}</LearnerLayout>
}
