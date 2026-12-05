import { useState } from 'react'
import { opportunityTypes } from '../data/opportunities.js'
import { useLearnerStorage } from '../hooks/useLearnerStorage.js'
import { PageHeading } from '../layouts/LearnerLayout.jsx'

const statuses = ['Planned', 'Applied', 'Interview', 'Offer', 'Unsuccessful', 'Withdrawn']

export default function ApplicationsPage({ user }) {
  const [applications, saveApplications] = useLearnerStorage(user.id, 'applications', [])
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const visible = applications.filter(application => !filter || application.status === filter)

  function save(next, confirmation) {
    setError('')
    setMessage('')
    try {
      saveApplications(next)
      setMessage(confirmation)
      return true
    } catch {
      setError('Could not save the application in this browser.')
      return false
    }
  }

  function add(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const title = values.title.trim()
    const organization = values.organization.trim()
    if (!title || !organization) {
      setMessage('')
      setError('Enter a role title and organization.')
      return
    }
    const application = { ...values, title, organization, id: crypto.randomUUID() }
    if (save([application, ...applications], 'Application added to your tracker.')) form.reset()
  }

  return <>
    <PageHeading title="My applications">Track opportunities you plan to apply for and applications you submit externally. Your tracker is saved in this browser.</PageHeading>
    <form className="card mb-4 grid gap-4 sm:grid-cols-2" onSubmit={add}>
      <h2 className="sm:col-span-2">Add an application</h2>
      <label className="field">Role or assignment<input className="control" name="title" maxLength={140} required /></label>
      <label className="field">Organization<input className="control" name="organization" maxLength={140} required /></label>
      <label className="field">Opportunity type
        <select className="control" name="type">{opportunityTypes.map(type => <option key={type}>{type}</option>)}</select>
      </label>
      <label className="field">Status<select className="control" name="status">
        {statuses.map(status => <option key={status}>{status}</option>)}
      </select></label>
      <label className="field">Date applied (optional)<input type="date" name="date" className="control" /></label>
      <label className="field">Notes (optional)<input className="control" name="notes" maxLength={350} /></label>
      <div><button className="button">Add to tracker</button></div>
    </form>
    {error && <p className="error mb-4" role="alert">{error}</p>}
    {message && <p className="notice mb-4" role="status">{message}</p>}
    <section className="card">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2>Tracked applications</h2>
        <label className="field">Filter by status
          <select className="control" value={filter} onChange={event => setFilter(event.target.value)}>
            <option value="">All statuses</option>
            {statuses.map(status => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      {visible.length === 0 && <p className="text-muted">{applications.length ? 'No applications match this status.' : 'Your tracker is empty.'}</p>}
      <ul className="divide-y divide-line">
        {visible.map(application => <li key={application.id} className="flex flex-wrap items-end justify-between gap-3 py-4">
          <div className="min-w-0 break-words">
            <h3 className="font-semibold">{application.title}</h3>
            <p className="text-sm text-muted">{application.organization} · {application.type}</p>
            {application.date && <p className="text-sm text-muted">Applied <time dateTime={application.date}>{application.date}</time></p>}
            {application.notes && <p className="mt-2 text-sm">{application.notes}</p>}
          </div>
          <label className="field">Status<span className="sr-only"> for {application.title}</span>
            <select className="control" value={application.status} onChange={event => {
              const status = event.target.value
              save(applications.map(item => item.id === application.id ? { ...item, status } : item), 'Application status updated.')
            }}>
              {statuses.map(status => <option key={status}>{status}</option>)}
            </select>
          </label>
        </li>)}
      </ul>
      <a className="text-link mt-4 inline-block" href="#/opportunities">Browse opportunities</a>
    </section>
  </>
}
