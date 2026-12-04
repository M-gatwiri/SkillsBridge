import { useCallback, useState } from 'react'
import LoadStatus from '../components/LoadStatus.jsx'
import { roadmaps } from '../data/roadmaps.js'
import { useLearnerStorage } from '../hooks/useLearnerStorage.js'
import { useLoad } from '../hooks/useLoad.js'
import { PageHeading } from '../layouts/LearnerLayout.jsx'
import { api } from '../services/api.js'
import { levels } from '../services/skills.js'

function Roadmap({ entries, goal }) {
  const assessed = new Map(entries.filter(entry => entry.skill).map(entry => [
    entry.skill.name.trim().toLowerCase(), entry.proficiency,
  ]))
  const milestones = goal.skills.map(([name, target]) => {
    const current = assessed.get(name.toLowerCase())
    return { name, target, current, complete: levels.indexOf(current) >= levels.indexOf(target) }
  })
  const complete = milestones.filter(milestone => milestone.complete).length

  return <section className="card mt-4">
    <h2>{goal.label} roadmap</h2>
    <p className="mt-2 text-sm text-muted">{complete} of {milestones.length} suggested skill targets met</p>
    <progress className="mt-2 w-full accent-brand" value={complete} max={milestones.length} aria-label="Suggested skill targets met" />
    <ol className="mt-4 divide-y divide-line">
      {milestones.map(({ name, target, current, complete }) => <li key={name} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div><h3 className="font-semibold">{name}</h3><p className="text-sm text-muted">{current || 'Unassessed'} · Target {target}</p></div>
        <span className="tag">{complete ? 'Target met' : current ? 'Develop further' : 'Assess this skill'}</span>
      </li>)}
    </ol>
    <a className="text-link" href="#/assessment">Update assessment</a>
  </section>
}

export default function RoadmapPage({ token, user }) {
  const [key, setKey] = useLearnerStorage(user.id, 'career-goal', 'frontend')
  const [error, setError] = useState('')
  const load = useCallback(signal => api('/users/me/skills', { token, signal }), [token])
  const state = useLoad(load)
  return <>
    <PageHeading title="Career roadmap">Compare your self-assessed skills with suggested targets for a career path.</PageHeading>
    <label className="field mb-4 max-w-sm">Career goal
      <select className="control" value={key} onChange={event => {
        setError('')
        try {
          setKey(event.target.value)
        } catch {
          setError('Could not save the target in this browser.')
        }
      }}>
        {Object.entries(roadmaps).map(([id, goal]) => <option key={id} value={id}>{goal.label}</option>)}
      </select>
    </label>
    {error && <p className="error" role="alert">{error}</p>}
    <LoadStatus {...state} />
    {state.data && <Roadmap entries={state.data.skills} goal={roadmaps[key] || roadmaps.frontend} />}
    <a className="text-link mt-4 inline-block" href="#/resources">Find learning resources</a>
  </>
}
