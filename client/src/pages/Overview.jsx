import { useCallback, useState } from 'react'
import CourseLogo from '../components/CourseLogo.jsx'
import { resources } from '../data/resources.js'
import { opportunitySources } from '../data/opportunities.js'
import { useLearnerStorage, readLearnerValue } from '../hooks/useLearnerStorage.js'
import { useLoad } from '../hooks/useLoad.js'
import { api } from '../services/api.js'
import { levels } from '../services/skills.js'

const guides = resources.slice(0, 3)
const emptyPlan = { completed: {}, interview: '' }
const localDay = date => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const formatDate = date => new Date(date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function Skills({ token }) {
  const load = useCallback(signal => token ? api('/users/me/skills', { token, signal }) : Promise.resolve({ skills: [] }), [token])
  const state = useLoad(load)
  const skills = (state.data?.skills || []).filter(entry => entry.skill && levels.includes(entry.proficiency))

  return <section className="dashboard-panel">
    <div className="dashboard-section-heading"><h2>Skill tracker</h2><a className="dashboard-link" href="#/assessment">Full assessment</a></div>
    {state.loading && <p role="status">Loading skills...</p>}
    {state.error && <p role="alert">Could not load skills. <button className="text-link" onClick={state.retry}>Retry</button></p>}
    {!state.loading && !state.error && !skills.length && <p className="text-muted">{token ? 'Add skills in your assessment to track them here.' : 'Log in and assess your skills to see your progress.'}</p>}
    {skills.slice(0, 4).map(({ skill, proficiency }) => <div className="dashboard-skill" key={skill._id}>
      <p><strong>{skill.name}</strong><span>{proficiency}</span></p>
      <meter min={0} max={levels.length} value={levels.indexOf(proficiency) + 1} aria-label={skill.name + ': ' + proficiency} />
    </div>)}
  </section>
}

function Calendar({ interview }) {
  const today = new Date()
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const label = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const offset = (month.getDay() + 6) % 7
  const change = amount => setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1))

  return <section className="dashboard-panel">
    <div className="dashboard-section-heading"><h2>Calendar</h2><div className="dashboard-calendar-nav">
      <button className="button-secondary" aria-label="Previous month" onClick={() => change(-1)}>&lt;</button>
      <button className="button-secondary" aria-label="Next month" onClick={() => change(1)}>&gt;</button>
    </div></div>
    <p className="dashboard-month" aria-live="polite">{label}</p>
    <div className="dashboard-calendar" aria-label={label}>
      {dayLabels.map(day => <span key={day} className="dashboard-weekday">{day}</span>)}
      {Array.from({ length: offset }, (_, index) => <span key={'empty' + index} aria-hidden="true" />)}
      {Array.from({ length: days }, (_, index) => {
        const day = index + 1
        const date = localDay(new Date(month.getFullYear(), month.getMonth(), day))
        const scheduled = interview?.startsWith(date)
        return <time key={date} dateTime={date} data-scheduled={scheduled || undefined} aria-current={date === localDay(today) ? 'date' : undefined} title={scheduled ? 'Mock interview practice' : undefined}>{day}{scheduled && <span className="sr-only"> Mock interview practice</span>}</time>
      })}
    </div>
    {interview && <p className="dashboard-calendar-note">Practice session: {formatDate(interview)}</p>}
  </section>
}

function CvPanel() {
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  function choose(file) {
    if (!file) return
    if (!/\.(pdf|docx)$/i.test(file.name) || file.size > 10 * 1024 ** 2) {
      setError('Choose a PDF or DOCX file up to 10 MB.')
      return
    }
    setError('')
    setFile(file)
  }

  return <section className="dashboard-panel">
    <h2>Upload your CV</h2>
    <p>Keep your CV handy while browsing. Files stay in this tab.</p>
    <label className="dashboard-upload" onDragOver={event => event.preventDefault()} onDrop={event => {
      event.preventDefault()
      choose(event.dataTransfer.files[0])
    }}>
      <span className="dashboard-folder" aria-hidden="true"></span><strong>Drag and drop or choose a file</strong>
      <input type="file" accept=".pdf,.docx" onChange={event => { choose(event.target.files[0]); event.target.value = '' }} />
    </label>
    {error && <p role="alert" className="error">{error}</p>}
    {file && <p className="dashboard-file" role="status">{file.name} <button className="text-link" onClick={() => setFile(null)}>Remove</button></p>}
  </section>
}

function JobFeed({ sources }) {
  const [active, setActive] = useState(0)
  const count = sources.length
  const move = direction => setActive(current => (current + direction + count) % count)

  return <section className="dashboard-panel dashboard-job-feed">
    <div className="dashboard-section-heading"><h2>Job feed</h2></div>
    <p>Check current listings directly with each provider.</p>
    {count ? <>
      <div className="job-stack" aria-label="Job sources">
        {sources.map((source, index) => {
          const depth = (index - active + count) % count
          return <a key={source.id} className="job-stack-card" data-depth={depth}
            href={source.url} target="_blank" rel="noreferrer"
            aria-hidden={depth !== 0 || undefined} tabIndex={depth === 0 ? 0 : -1}>
            <span className="dashboard-provider-icon"><img alt="" loading="lazy" src={'https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(new URL(source.url).hostname)} /></span>
            <span><strong>{source.title}</strong><small>{source.organization} / {source.type}</small></span>
            <span className="job-stack-arrow" aria-hidden="true">&#8599;</span>
          </a>
        })}
      </div>
      {count > 1 && <div className="job-stack-controls">
        <button type="button" aria-label="Previous job source" onClick={() => move(-1)}>&#8249;</button>
        <span role="status" aria-label={sources[active].title + ', ' + (active + 1) + ' of ' + count}>{active + 1} / {count}</span>
        <button type="button" aria-label="Next job source" onClick={() => move(1)}>&#8250;</button>
      </div>}
    </> : <p role="status">No job sources match your search.</p>}
    <a className="dashboard-link dashboard-card-action" href="#/opportunities">Browse all sources</a>
  </section>
}

export default function Overview({ user, token, query }) {
  const [plan, savePlan] = useLearnerStorage(user?.id || 'guest', 'dashboard-plan', emptyPlan)
  const [status, setStatus] = useState('')
  const [storageError, setStorageError] = useState('')
  const completed = plan.completed
  const applications = user ? readLearnerValue(user.id, 'applications', []) : []
  const offers = Array.isArray(applications) ? applications.filter(item => item.status === 'Offer').length : 0
  const next = guides.find(guide => !completed[guide.url])
  const recent = Array.from({ length: 7 }, (_, index) => {
    const day = new Date()
    day.setDate(day.getDate() - 6 + index)
    return { label: day.toLocaleDateString(undefined, { weekday: 'short' }), count: Object.values(completed).filter(date => date === localDay(day)).length }
  })
  const peak = Math.max(1, ...recent.map(day => day.count))
  const search = query.trim().toLowerCase()
  const listings = opportunitySources.filter(source => [source.title, source.organization, source.type].join(' ').toLowerCase().includes(search))

  function save(value, message) {
    setStorageError('')
    setStatus('')
    try {
      savePlan(value)
      setStatus(message)
    } catch {
      setStorageError('Browser storage is unavailable. Your changes were not saved.')
    }
  }

  return <div className="dashboard">
    <div className="dashboard-welcome">
      <div><h1>{user?.name ? 'Welcome, ' + user.name.trim().split(/\s+/)[0] : 'Your career dashboard'}</h1>
      <p>Keep track of your learning, applications and interview practice.</p></div>
    </div>
    {status && <p className="notice" role="status">{status}</p>}
    {storageError && <p className="error" role="alert">{storageError}</p>}
    <div className="dashboard-board">
      <div className="dashboard-work">
        <div className="dashboard-metrics">
          <section className="dashboard-panel">
            <div className="dashboard-section-heading"><h2>Lessons completed</h2><a href="#/resources" className="dashboard-link">Resources</a></div>
            <strong className="dashboard-count">{Object.keys(completed).length}</strong>
            <p>Completed in this browser</p>
            <ul className="dashboard-bars" aria-label="Completions by day over the last seven days">
              {recent.map(({ label, count }) => <li key={label}><span className="dashboard-bar-track" aria-hidden="true"><span style={{ '--bar': (count / peak * 100) + '%' }} /></span><span>{label}</span><span className="sr-only">{count} completed</span></li>)}
            </ul>
          </section>
          <Skills token={token} />
        </div>
        <div className="dashboard-equal-row dashboard-feature-row" aria-label="Career actions"><JobFeed key={listings.map(source => source.id).join(",")} sources={listings} />
          <section className="dashboard-panel dashboard-practice">
            <h2>Offer</h2><span className="tag">{offers} {offers === 1 ? 'offer' : 'offers'} in your tracker</span>
            <h3>Mock interview</h3>
            <p>Reserve time to practise on your own.</p>
            <form key={plan.interview} onSubmit={event => {
              event.preventDefault()
              const value = new FormData(event.currentTarget).get('practice')
              if (value) save({ ...plan, interview: value }, 'Practice session saved to your calendar.')
            }}>
              <label className="field">Practice time<input className="control" name="practice" type="datetime-local" defaultValue={plan.interview} required /></label>
              <button className="button">Schedule</button>
              {plan.interview && <button className="button-secondary" type="button" onClick={() => save({ ...plan, interview: '' }, 'Practice session removed.')}>Clear</button>}
            </form>
          </section>
          <CvPanel />
        </div>
        <section>
          <div className="dashboard-section-heading"><h2>Course recommendations</h2><a className="dashboard-link" href="#/resources">View all</a></div>
          <div className="dashboard-resources">
            {guides.map((guide, index) => <article key={guide.url} className={'dashboard-resource resource-' + index}>
              <CourseLogo url={guide.url} provider={guide.provider} />
              <div className="dashboard-course-heading"><h3><a href={guide.url} target="_blank" rel="noreferrer">{guide.title}</a></h3>
                <details className="dashboard-course-menu"><summary aria-label={'Options for ' + guide.title}><span aria-hidden="true">&#8942;</span></summary>
                  <a href={guide.url} target="_blank" rel="noreferrer">Open lesson</a>
                  <a href="#/resources">View resources</a>
                </details>
              </div>
              <p className="dashboard-resource-provider">{guide.provider}</p>
              <ul className="dashboard-course-tags">{guide.skills.slice(0, 2).map(skill => <li key={skill}>{skill}</li>)}</ul>
            </article>)}
          </div>
        </section>
      </div>
      <aside className="dashboard-rail" aria-label="Schedule and next lesson">
        <Calendar interview={plan.interview} />
        <section className="dashboard-panel dashboard-next">
          <h2>Upcoming lessons</h2>
          <p>{Object.keys(completed).length} of {guides.length} starter lessons completed</p>
          <progress max={guides.length} value={Object.keys(completed).length} aria-label="Starter lesson progress" />
          {next ? <><h3>{next.title}</h3>
            <a className="button" href={next.url} target="_blank" rel="noreferrer">Open lesson</a>
            <button className="button-secondary" onClick={() => save({ ...plan, completed: { ...completed, [next.url]: localDay(new Date()) } }, 'Lesson marked complete.')}>Mark complete</button>
          </> : <p>Starter lessons completed. <a className="text-link" href="#/resources">Explore more resources</a></p>}
        </section>
        <section className="dashboard-panel dashboard-community">
          <h2>Community</h2><p>Find places to contribute and learn with others.</p><a className="dashboard-link" href="#/opportunities">Explore volunteering</a>
        </section>
      </aside>
    </div>
  </div>
}
