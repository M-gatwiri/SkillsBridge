import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import BackButton from '../components/routing/BackButton'
import { useAuth } from '../context/useAuth'
import { getMentor } from '../services/mentorService'
import { createMentorshipRequest } from '../services/mentorshipService'

export default function MentorDetailsPage() {
  const { mentorId } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [result, setResult] = useState({ mentorId: null, profile: null, error: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [requestError, setRequestError] = useState('')

  useEffect(() => {
    let active = true
    getMentor(mentorId)
      .then((data) => active && setResult({ mentorId, profile: data, error: '' }))
      .catch((loadError) => active && setResult({ mentorId, profile: null, error: loadError.response?.data?.message || loadError.message || 'Unable to load the mentor profile.' }))
    return () => { active = false }
  }, [mentorId])

  async function submit(event) {
    event.preventDefault()
    setSending(true)
    setRequestError('')
    const form = new FormData(event.currentTarget)
    try {
      await createMentorshipRequest({
        mentorProfileId: profile._id,
        message: form.get('message'),
        goals: String(form.get('goals') || '').split(',').map((goal) => goal.trim()).filter(Boolean),
      })
      setSent(true)
    } catch (submitError) {
      setRequestError(submitError.response?.data?.message || submitError.message || 'Unable to send your request.')
    } finally {
      setSending(false)
    }
  }

  const fallback = `/mentors${location.search}`
  const loading = result.mentorId !== mentorId
  const profile = loading ? null : result.profile
  const error = loading ? '' : result.error
  const mentorUser = profile?.user || {}

  return <main className="page-shell">
    <BackButton fallback={fallback}>← Back to mentors</BackButton>
    {loading && <div className="state-card" role="status">Loading mentor profile…</div>}
    {error && <div className="state-card error" role="alert">{error}</div>}
    {profile && <section className="mentor-detail">
      <div className="mentor-avatar large" aria-hidden="true">{mentorUser.name?.charAt(0)?.toUpperCase() || 'M'}</div>
      <div>
        <p className="eyebrow">Mentor profile</p>
        <h1>{mentorUser.name || 'Mentor'}</h1>
        <p className="detail-headline">{mentorUser.headline || 'Career mentor'}</p>
        {mentorUser.location && <p className="detail-location">{mentorUser.location}</p>}
        <p className="detail-bio">{profile.bio || 'No biography provided yet.'}</p>
        {profile.expertise?.length > 0 && <div className="tag-list">{profile.expertise.map((item) => <span className="tag" key={item}>{item}</span>)}</div>}
        {profile.availability && <p><strong>Availability:</strong> {profile.availability}</p>}
        {sent ? <p className="status-note" role="status">Request sent. Follow its status in My mentorships.</p>
          : user?.role === 'learner' ? <form className="request-form" onSubmit={submit}>
            <label>Your introduction<textarea name="message" minLength="10" maxLength="1000" required placeholder="Share what you are working toward and why you would like guidance." /></label>
            <label>Goals <small>(separate with commas)</small><input name="goals" placeholder="Build a portfolio, prepare for interviews" /></label>
            {requestError && <p role="alert" className="error-text">{requestError}</p>}
            <button className="button primary" disabled={sending}>{sending ? 'Sending…' : 'Request mentorship'}</button>
          </form> : <div className="request-gate">
            <p>{user ? 'Mentorship requests are for learner accounts.' : 'Log in as a learner to request mentorship.'}</p>
            {!user && <button className="button primary" onClick={() => navigate('/login', { state: { from: location } })}>Log in</button>}
          </div>}
      </div>
    </section>}
  </main>
}
