import { useCallback, useState } from 'react'
import LoadStatus from '../components/LoadStatus.jsx'
import { useLoad } from '../hooks/useLoad.js'
import { PageHeading } from '../layouts/LearnerLayout.jsx'
import { api } from '../services/api.js'
import { levels, loadAssessment } from '../services/skills.js'

function LevelSelect({ value }) {
  return <select className="control" name="proficiency" defaultValue={value}>
    {levels.map(level => <option key={level}>{level}</option>)}
  </select>
}

function assessmentFields(form) {
  const data = new FormData(form)
  return { proficiency: data.get('proficiency'), isLearning: data.has('isLearning') }
}

function AssessmentForm({ data, token }) {
  const [entries, setEntries] = useState(data.entries)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const available = data.catalogue.filter(skill => !entries.some(entry => entry.skill?._id === skill._id))

  async function save(method, skillId, body) {
    const root = '/users/me/skills'
    setBusy(true)
    setError('')
    setStatus('')
    try {
      const result = await api(method === 'POST' ? root : root + '/' + encodeURIComponent(skillId), { method, token, body })
      // The delete response may include unpopulated skill IDs.
      setEntries(method === 'DELETE' ? entries.filter(entry => entry.skill?._id !== skillId) : result.skills)
      setStatus(method === 'DELETE' ? 'Skill removed.' : 'Assessment saved.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return <div className="grid gap-4">
    {error && <p role="alert" className="error">{error}</p>}
    {status && <p role="status" className="notice">{status}</p>}
    <form className="card" onSubmit={event => {
      event.preventDefault()
      const form = event.currentTarget
      save('POST', new FormData(form).get('skill'), assessmentFields(form))
    }}>
      <h2>Add a skill</h2>
      {available.length ? <fieldset disabled={busy} className="mt-4 grid items-end gap-3 sm:grid-cols-2">
        <label className="field">Skill<select className="control" name="skill" required>
          <option value="">Choose a skill</option>
          {available.map(skill => <option key={skill._id} value={skill._id}>{skill.name}</option>)}
        </select></label>
        <label className="field">Proficiency<LevelSelect value="Beginner" /></label>
        <label className="text-sm"><input type="checkbox" name="isLearning" /> Currently learning</label>
        <button className="button">Add skill</button>
      </fieldset> : <p className="mt-2 text-muted">There are no additional skills in the catalogue.</p>}
    </form>
    <section className="card">
      <h2>Your self-assessment</h2>
      {!entries.length && <p className="mt-2 text-muted">Add a skill to start your assessment.</p>}
      {entries.filter(entry => entry.skill).map(({ skill, proficiency, isLearning }) => <form key={skill._id} className="mt-4 border-t border-line pt-4" onSubmit={event => {
        event.preventDefault()
        save('PATCH', skill._id, assessmentFields(event.currentTarget))
      }}>
        <fieldset disabled={busy} className="flex flex-wrap items-end gap-3">
          <legend className="mb-2 font-semibold">{skill.name}</legend>
          <label className="field">Proficiency<LevelSelect value={proficiency} /></label>
          <label className="py-2 text-sm"><input type="checkbox" name="isLearning" defaultChecked={isLearning} /> Currently learning</label>
          <button className="button-secondary">Save</button>
          <button className="button-secondary" type="button" onClick={() => save('DELETE', skill._id)}>Remove</button>
        </fieldset>
      </form>)}
    </section>
    <a className="text-link" href="#/roadmap">View your career roadmap</a>
  </div>
}

export default function AssessmentPage({ token }) {
  const load = useCallback(signal => loadAssessment(token, signal), [token])
  const state = useLoad(load)
  return <>
    <PageHeading title="Skills assessment">Rate your own proficiency and mark the skills you are currently learning.</PageHeading>
    <LoadStatus {...state} />
    {state.data && <AssessmentForm data={state.data} token={token} />}
  </>
}
