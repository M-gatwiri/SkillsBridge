import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BackButton from '../components/routing/BackButton'
import { request } from '../services/api'
import { useAuth } from '../context/useAuth'

export default function OpportunityDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [opportunity, setOpportunity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    request(`/opportunities/${id}`)
      .then((data) => active && setOpportunity(data.opportunity))
      .catch((loadError) => active && setError(loadError.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [id])

  return (
    <main className="page-shell">
      <BackButton fallback="/opportunities" >← Back to opportunities</BackButton>
      {loading && <div className="state-card" role="status">Loading opportunity…</div>}
      {error && <div className="state-card error" role="alert">{error}</div>}
      {opportunity && <article className="opportunity-card">
        <span className="tag">{opportunity.type}</span>
        <h1>{opportunity.title}</h1>
        <p>{opportunity.organization?.name || 'Organization'} · {opportunity.location}</p>
        <p>{opportunity.description}</p>
        {opportunity.requirements?.length > 0 && <>
          <h2>Requirements</h2>
          <ul>{opportunity.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
        </>}
        <p>Apply by {opportunity.applicationDeadline ? new Date(opportunity.applicationDeadline).toLocaleDateString() : 'See listing'}</p>
        {user?.role === 'learner' && <Link className="button primary" to="/learner/applications" state={{ opportunityId: opportunity._id }}>
          Apply through SkillBridge
        </Link>}
      </article>}
    </main>
  )
}
