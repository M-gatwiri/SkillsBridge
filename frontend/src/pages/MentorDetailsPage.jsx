import { useEffect, useState } from 'react'
import { getMentor } from '../services/mentorService'

export default function MentorDetailsPage({ mentorId, onBack }) {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requestState, setRequestState] = useState('idle')

  useEffect(() => {
    let active = true
    getMentor(mentorId)
      .then((result) => active && setProfile(result))
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load the mentor profile.')
      })
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [mentorId])

  const user = profile?.user || {}

  return (
    <main className="page-shell">
      <button type="button" className="back-button" onClick={onBack}>← Back to mentors</button>
      {loading && <div className="state-card">Loading mentor profile…</div>}
      {!loading && error && <div className="state-card error" role="alert">{error}</div>}
      {!loading && !error && profile && (
        <section className="mentor-detail">
          <div className="mentor-avatar large" aria-hidden="true">{user.name?.charAt(0)?.toUpperCase() || 'M'}</div>
          <div>
            <p className="eyebrow">Mentor profile</p>
            <h1>{user.name || 'Mentor'}</h1>
            <p className="detail-headline">{user.headline || 'Career mentor'}</p>
            {user.location && <p className="detail-location">{user.location}</p>}
            <p className="detail-bio">{profile.bio || 'No biography provided yet.'}</p>
            {profile.expertise?.length > 0 && <div className="tag-list">{profile.expertise.map((item) => <span className="tag" key={item}>{item}</span>)}</div>}
            {profile.availability && <p><strong>Availability:</strong> {profile.availability}</p>}
            {requestState === 'idle' && (
              <button type="button" className="button primary" onClick={() => setRequestState('pending-local')}>
                Request mentorship
              </button>
            )}
            {requestState === 'pending-local' && (
              <p className="status-note" role="status">Request interface ready — submission is available after mentorship request backend Issue 9 is integrated.</p>
            )}
          </div>
        </section>
      )}
    </main>
  )
}
