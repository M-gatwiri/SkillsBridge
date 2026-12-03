import { useState } from 'react'
import { opportunitySources, opportunityTypes } from '../data/opportunities.js'
import { PageHeading } from '../layouts/LearnerLayout.jsx'

export default function OpportunitiesPage() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const results = opportunitySources.filter(source =>
    (!type || source.type === type) &&
    [source.title, source.organization, source.location, source.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )

  return <>
    <PageHeading title="Opportunities">Browse sources for internships, volunteering and entry-level jobs. Check current openings and apply on the provider website.</PageHeading>
    <div className="card mb-4 grid gap-3 sm:grid-cols-2">
      <label className="field">Search by keyword or location
        <input type="search" className="control" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <label className="field">Opportunity type
        <select className="control" value={type} onChange={event => setType(event.target.value)}>
          <option value="">All types</option>
          {opportunityTypes.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
    </div>
    <p className="mb-3 text-sm text-muted" role="status">{results.length} sources found</p>
    <div className="grid gap-4">
      {results.map(source => <article key={source.id} className="card grid gap-2">
        <span className="tag justify-self-start">{source.type}</span>
        <h2>{source.title}</h2>
        <p className="text-sm text-muted">{source.organization} · {source.location}</p>
        <p>{source.description}</p>
        <a className="text-link" href={source.url} target="_blank" rel="noreferrer" aria-label={'Browse ' + source.title + ' (new tab)'}>Browse openings</a>
      </article>)}
    </div>
  </>
}
