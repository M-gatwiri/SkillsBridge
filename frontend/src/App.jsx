import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './context/useAuth'
import BackButton from './components/routing/BackButton'
import ProtectedRoute from './components/routing/ProtectedRoute'
import { roleDashboard } from './components/routing/roles'
import AuthPage from './pages/AuthPage'
import EmployerDashboard from './pages/EmployerDashboard'
import LearnerDashboard from './pages/LearnerDashboard'
import { ApplicationsPanel, AssessmentPanel, ProfilePage, ResourcePanel } from './pages/LearnerTools'
import MentorDetailsPage from './pages/MentorDetailsPage'
import MentorDiscoveryPage from './pages/MentorDiscoveryPage'
import MentorshipDashboard from './pages/MentorshipDashboard'
import OpportunityDetailsPage from './pages/OpportunityDetailsPage'
import { request } from './services/api'

function SiteLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  function logOut() {
    signOut()
    navigate('/', { replace: true })
  }

  return <div className="app-shell">
    <header className="topbar">
      <Link className="brand" to={user ? roleDashboard(user.role) : '/'}>
        <span className="brand-mark">S</span>skillbridge
      </Link>
      <nav aria-label="Main navigation">
        <NavLink className={({ isActive }) => isActive ? 'nav-active' : ''} to="/mentors">Find a mentor</NavLink>
        <NavLink className={({ isActive }) => isActive ? 'nav-active' : ''} to="/opportunities">Opportunities</NavLink>
        {user ? <>
          <NavLink className="nav-cta" to={roleDashboard(user.role)}>
            {user.role === 'learner' ? 'My dashboard' : user.role === 'mentor' ? 'Mentorships' : 'Organization workspace'}
          </NavLink>
          <button type="button" onClick={logOut}>Log out</button>
        </> : <>
          <NavLink to="/login">Log in</NavLink>
          <NavLink className="nav-cta" to="/register">Join SkillBridge</NavLink>
        </>}
      </nav>
    </header>
    <Outlet />
  </div>
}

function LandingPage() {
  return <main className="landing">
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow">Your next chapter starts here</span>
        <h1>Turn your skills into <em>opportunity.</em></h1>
        <p>Build confidence, learn with purpose and find the people who can help you move forward.</p>
        <div className="hero-actions">
          <Link className="button primary" to="/register">Get started <span>→</span></Link>
          <Link className="button secondary" to="/opportunities">Explore opportunities</Link>
        </div>
        <p className="hero-footnote">A bridge between learning and meaningful work.</p>
      </div>
      <div className="hero-art" aria-label="Illustration connecting learning and work">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="bridge-card"><span className="bridge-icon">→</span><strong>Skills</strong><small>Growing every day</small></div>
        <div className="bridge-card bridge-card-right"><span className="bridge-icon green">✓</span><strong>What's next</strong><small>Closer than you think</small></div>
        <div className="bridge-line"><span /><span /><span /></div>
        <div className="art-caption">LEARN <b>·</b> CONNECT <b>·</b> GROW</div>
      </div>
    </section>
    <section className="proof-row">
      <div><strong>Learn</strong><span>Discover what to build next</span></div>
      <div><strong>Connect</strong><span>Get guidance from people who've been there</span></div>
      <div><strong>Grow</strong><span>Take your next step with confidence</span></div>
    </section>
    <section className="mission">
      <div><span className="eyebrow">The SkillBridge approach</span><h2>Potential deserves a pathway.</h2></div>
      <p>We bring career learning, mentorship and work opportunities into one welcoming place, helping young people turn ambition into action.</p>
      <div className="sdg">
        <span>4</span><div><b>Quality education</b><small>Learning that leads somewhere.</small></div>
        <span>8</span><div><b>Decent work</b><small>More pathways into opportunity.</small></div>
      </div>
    </section>
    <footer>
      <span className="brand"><span className="brand-mark">S</span>skillbridge</span>
      <span>Connecting potential to possibility.</span>
      <div><Link to="/mentors">Mentors</Link><Link to="/opportunities">Opportunities</Link><span>SDG 4 · SDG 8</span></div>
    </footer>
  </main>
}

function AuthRoute({ mode }) {
  const { user, signIn, signUp, sessionError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [error, setError] = useState(sessionError)

  useEffect(() => {
    if (!user) return
    const from = location.state?.from
    const destination = from ? `${from.pathname}${from.search || ''}${from.hash || ''}` : roleDashboard(user.role)
    navigate(destination, { replace: true, state: from?.state })
  }, [user, location.state, navigate])

  async function submit(form) {
    setError('')
    if (mode === 'register') {
      await signUp(form)
      setNotice('Account created. Log in with your new credentials.')
      navigate('/login', { replace: true, state: { notice: 'Account created. Log in with your new credentials.' } })
      return
    }
    const account = await signIn(form)
    const from = location.state?.from
    const destination = from ? `${from.pathname}${from.search || ''}${from.hash || ''}` : roleDashboard(account.role)
    navigate(destination, { replace: true, state: from?.state })
  }

  return <>
    <main className="page-shell"><BackButton fallback="/">← Back</BackButton></main>
    <AuthPage
      key={mode}
      mode={mode}
      onSubmit={submit}
      onMode={(nextMode) => navigate(nextMode === 'register' ? '/register' : '/login', { state: location.state })}
      notice={notice}
      initialError={error}
    />
  </>
}

function OpportunitiesPage() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let active = true
    request('/opportunities')
      .then((data) => active && setItems(data.opportunities || []))
      .catch((loadError) => active && setError(loadError.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  return <main className="page-shell">
    <BackButton fallback={user ? roleDashboard(user.role) : '/'}>← Back</BackButton>
    <div className="page-heading"><div><span className="eyebrow">Make your next move</span><h1>Explore opportunities</h1><p>Current openings shared by organizations on SkillBridge.</p></div></div>
    {loading && <div className="state-card" role="status">Loading opportunities…</div>}
    {error && <div className="state-card error" role="alert">{error}</div>}
    {!loading && !error && !items.length && <div className="state-card">No published opportunities available right now.</div>}
    <div className="opportunity-grid">
      {items.map((item) => <article className="opportunity-card" key={item._id}>
        <span className="tag">{item.type}</span><h2>{item.title}</h2>
        <p>{item.organization?.name || 'Organization'} · {item.location}</p>
        <p className="op-description">{item.description}</p>
        <small>Apply by {item.applicationDeadline ? new Date(item.applicationDeadline).toLocaleDateString() : 'See listing'}</small>
        <div className="hero-actions">
          <Link className="button secondary" to={`/opportunities/${item._id}`} state={{ from: location }}>View details</Link>
          {user?.role === 'learner' && <button className="button primary" onClick={() => navigate('/learner/applications', { state: { from: location, opportunityId: item._id } })}>Apply through SkillBridge</button>}
        </div>
      </article>)}
    </div>
  </main>
}

function LearnerDashboardRoute() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const destinations = {
    profile: '/learner/profile', assessment: '/learner/skills', resources: '/learner/resources',
    applications: '/learner/applications', mentors: '/mentors', opportunities: '/opportunities',
  }
  return <LearnerDashboard user={user} onNavigate={(page) => navigate(destinations[page] || '/learner/dashboard')} />
}

function LearnerProfileRoute() {
  const { user, updateUser } = useAuth()
  return <main className="page-shell"><BackButton fallback="/learner/dashboard">← Back to dashboard</BackButton><ProfilePage user={user} onSaved={updateUser} /></main>
}

function LearnerSkillsRoute() {
  return <main className="page-shell"><BackButton fallback="/learner/dashboard">← Back to dashboard</BackButton><AssessmentPanel /></main>
}

function LearnerResourcesRoute() {
  return <main className="page-shell"><BackButton fallback="/learner/dashboard">← Back to dashboard</BackButton><ResourcePanel /></main>
}

function LearnerApplicationsRoute() {
  const location = useLocation()
  return <main className="page-shell"><BackButton fallback="/learner/dashboard">← Back to dashboard</BackButton><ApplicationsPanel initialOpportunityId={location.state?.opportunityId || ''} /></main>
}

function RoleHomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={roleDashboard(user?.role)} replace />
}

function NotFound() {
  return <main className="page-shell"><div className="state-card"><h1>Page not found</h1><Link className="button secondary" to="/">Return home</Link></div></main>
}

export default function App() {
  return <Routes>
    <Route element={<SiteLayout />}>
      <Route index element={<LandingPage />} />
      <Route path="login" element={<AuthRoute mode="login" />} />
      <Route path="register" element={<AuthRoute mode="register" />} />
      <Route path="auth" element={<Navigate to="/login" replace />} />
      <Route path="mentors" element={<MentorDiscoveryPage />} />
      <Route path="mentors/:mentorId" element={<MentorDetailsPage />} />
      <Route path="opportunities" element={<OpportunitiesPage />} />
      <Route path="opportunities/:id" element={<OpportunityDetailsPage />} />
      <Route element={<ProtectedRoute roles={['learner']} />}>
        <Route path="learner" element={<Navigate to="/learner/dashboard" replace />} />
        <Route path="learner/dashboard" element={<LearnerDashboardRoute />} />
        <Route path="learner/profile" element={<LearnerProfileRoute />} />
        <Route path="learner/skills" element={<LearnerSkillsRoute />} />
        <Route path="learner/resources" element={<LearnerResourcesRoute />} />
        <Route path="learner/applications" element={<LearnerApplicationsRoute />} />
        <Route path="learner/mentorships" element={<MentorshipDashboard />} />
      </Route>
      <Route element={<ProtectedRoute roles={['mentor']} />}>
        <Route path="mentor" element={<RoleHomeRedirect />} />
        <Route path="mentor/dashboard" element={<MentorshipDashboard />} />
        <Route path="mentor/mentorships" element={<MentorshipDashboard />} />
      </Route>
      <Route element={<ProtectedRoute roles={['employer']} />}>
        <Route path="employer" element={<Navigate to="/employer/dashboard" replace />} />
        <Route path="employer/dashboard" element={<EmployerDashboard />} />
        <Route path="employer/organization" element={<EmployerDashboard />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="dashboard" element={<RoleHomeRedirect />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
}
