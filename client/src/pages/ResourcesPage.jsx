import { useCallback, useState } from 'react'
import { resources } from '../data/resources.js'
import { roadmaps } from '../data/roadmaps.js'
import { readLearnerValue } from '../hooks/useLearnerStorage.js'
import { useLoad } from '../hooks/useLoad.js'
import { PageHeading } from '../layouts/LearnerLayout.jsx'
import { api } from '../services/api.js'
import { levels } from '../services/skills.js'

const skills = [...new Set(resources.flatMap(resource => resource.skills))].sort()

export default function ResourcesPage({ user, token }) {
  const [query, setQuery] = useState('')
  const [skill, setSkill] = useState('')
  const [recommendedOnly, setRecommendedOnly] = useState(false)
  const goal = roadmaps[readLearnerValue(user.id, 'career-goal', 'frontend')] || roadmaps.frontend
  const load = useCallback(signal => api('/users/me/skills', { token, signal }), [token])
  const { data } = useLoad(load)
  const assessed = new Map(data?.skills.filter(entry => entry.skill).map(entry => [
    entry.skill.name.trim().toLowerCase(), entry.proficiency,
  ]))
  const gaps = new Set(goal.skills.filter(([name, target]) =>
    levels.indexOf(assessed.get(name.toLowerCase())) < levels.indexOf(target),
  ).map(([name]) => name))
  const results = resources.filter(resource =>
    (!skill || resource.skills.includes(skill)) &&
    (!recommendedOnly || resource.skills.some(name => gaps.has(name))) &&
    [resource.title, resource.provider, ...resource.skills].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )

  return <>
    <PageHeading title="Learning resources">Find guides and courses by skill. Recommendations use your {goal.label.toLowerCase()} roadmap and self-assessment.</PageHeading>
    <div className="card mb-4 grid items-end gap-3 sm:grid-cols-2">
      <label className="field">Search resources<input type="search" className="control" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label className="field">Skill
        <select className="control" value={skill} onChange={event => setSkill(event.target.value)}>
          <option value="">All skills</option>
          {skills.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="text-sm"><input type="checkbox" checked={recommendedOnly} disabled={!data} onChange={event => setRecommendedOnly(event.target.checked)} /> Show recommendations only</label>
      {!data && <p className="text-sm text-muted">Recommendations are available once your assessment loads.</p>}
    </div>
    <p role="status" className="mb-3 text-sm text-muted">{results.length} resources found</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {results.map(resource => <article key={resource.url} className="card grid content-start gap-2">
        <p className="text-sm text-muted">{resource.provider}</p>
        <h2>{resource.title}</h2>
        <p className="text-sm text-muted">{resource.skills.join(' · ')}</p>
        {data && resource.skills.some(name => gaps.has(name)) && <span className="tag justify-self-start">Recommended for your goal</span>}
        <a className="text-link" href={resource.url} target="_blank" rel="noreferrer" aria-label={'Open ' + resource.title + ' (new tab)'}>Open resource</a>
      </article>)}
    </div>
  </>
}
