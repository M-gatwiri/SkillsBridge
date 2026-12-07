import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import MentorCard from '../components/mentor/MentorCard'
import { getMentorMatches, getMentors } from '../services/mentorService'

export default function MentorDiscoveryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [mentors, setMentors] = useState([])
  const filters = useMemo(() => ({
    expertise: searchParams.get('expertise') || '',
    location: searchParams.get('location') || '',
    search: searchParams.get('search') || '',
    limit: 50,
  }), [searchParams])
  const view = searchParams.get('view') === 'matches' ? 'matches' : 'discover'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const load = view === 'matches'
      ? getMentorMatches({ skill: filters.expertise })
      : getMentors(filters)

    load
      .then((result) => active && setMentors(result))
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load mentors.')
      })
      .finally(() => active && setLoading(false))

    return () => { active = false }
  }, [filters, view])

  const shownMentors = useMemo(() => mentors, [mentors])

  const updateFilter = (event) => {
    const { name, value } = event.target
    setLoading(true)
    setError('')
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    setSearchParams(next, { replace: true })
  }

  const changeView = (nextView) => {
    setLoading(true)
    setError('')
    const next = new URLSearchParams(searchParams)
    if (nextView === 'matches') next.set('view', nextView)
    else next.delete('view')
    setSearchParams(next, { replace: true })
  }

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Mentorship</p>
          <h1>Find a mentor</h1>
          <p>Discover experienced professionals who can help guide your career.</p>
        </div>
        <div className="segmented-control" aria-label="Mentor list type">
          <button type="button" className={view === 'discover' ? 'active' : ''} onClick={() => changeView('discover')}>Discover</button>
          <button type="button" className={view === 'matches' ? 'active' : ''} onClick={() => changeView('matches')}>My matches</button>
        </div>
      </section>

      <section className="filter-panel" aria-label="Mentor filters">
        <label>Expertise or skill<input name="expertise" value={filters.expertise} onChange={updateFilter} placeholder="e.g. Leadership" /></label>
        <label>Location<input name="location" value={filters.location} onChange={updateFilter} placeholder="e.g. Nairobi" /></label>
        <label>Search<input name="search" value={filters.search} onChange={updateFilter} placeholder="Name or biography" /></label>
      </section>

      {loading && <div className="state-card" role="status">Loading mentors…</div>}
      {!loading && error && <div className="state-card error" role="alert">{error}</div>}
      {!loading && !error && shownMentors.length === 0 && <div className="state-card">No mentors match these filters.</div>}

      {!loading && !error && shownMentors.length > 0 && (
        <section className="mentor-grid" aria-label="Mentor results">
          {shownMentors.map((item) => {
            const record = view === 'matches' ? item.mentor : item
            return (
              <MentorCard
                key={record._id}
                mentor={view === 'matches' ? item : { mentor: record }}
                match={view === 'matches' ? item.match : null}
                onView={(id) => navigate(`/mentors/${id}${location.search}`, { state: { from: location } })}
              />
            )
          })}
        </section>
      )}
    </main>
  )
}
