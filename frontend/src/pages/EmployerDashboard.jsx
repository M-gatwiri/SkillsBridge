import { useEffect, useState } from 'react'
import { request } from '../services/api'

const toDateTimeLocal = value => {
  const date = new Date(value)
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

export default function EmployerDashboard() {
  const [organization, setOrganization] = useState({})
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [hasOrganization, setHasOrganization] = useState(false)
  const [editingId, setEditingId] = useState('')
  const publishedCount = opportunities.filter(item => item.status === 'published').length

  async function load(refresh = false) {
    if (refresh) {
      setError('')
      setLoading(true)
    }

    try {
      const [profileResult, opportunitiesResult] = await Promise.allSettled([
        request('/profiles/employers/me'),
        request('/opportunities/me'),
      ])

      if (profileResult.status === 'fulfilled') {
        const currentOrganization = profileResult.value.profile?.organization
        if (currentOrganization) {
          setOrganization(currentOrganization)
          setHasOrganization(true)
        }
      }

      if (opportunitiesResult.status === 'fulfilled') {
        setOpportunities(opportunitiesResult.value.opportunities || [])
      }

      if (
        profileResult.status === 'rejected' &&
        profileResult.reason.cause?.response?.status !== 404
      ) {
        throw profileResult.reason
      }
      if (opportunitiesResult.status === 'rejected') throw opportunitiesResult.reason
    } catch (loadError) {
      setError(loadError.message || 'Could not load your organization dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    Promise.allSettled([
      request('/profiles/employers/me'),
      request('/opportunities/me'),
    ]).then(([profileResult, opportunitiesResult]) => {
      if (!active) return

      if (profileResult.status === 'fulfilled') {
        const currentOrganization = profileResult.value.profile?.organization
        if (currentOrganization) {
          setOrganization(currentOrganization)
          setHasOrganization(true)
        }
      } else if (profileResult.reason.cause?.response?.status !== 404) {
        setError(profileResult.reason.message || 'Could not load your employer profile.')
      }

      if (opportunitiesResult.status === 'fulfilled') {
        setOpportunities(opportunitiesResult.value.opportunities || [])
      } else {
        setError(opportunitiesResult.reason.message || 'Could not load your opportunities.')
      }
    }).finally(() => active && setLoading(false))

    return () => { active = false }
  }, [])

  async function saveOrganization(event) {
    event.preventDefault()
    const body = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const data = await request('/profiles/organizations/me', { method: 'PUT', body })
      await request('/profiles/employers/me', {
        method: 'PUT',
        body: { title: body.title || '', department: body.department || '', location: body.location || '' },
      })
      setOrganization(data.organization)
      setHasOrganization(true)
      setNotice('Organization profile saved.')
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setBusy(false)
    }
  }

  async function createOpportunity(event) {
    event.preventDefault()
    const form = event.currentTarget
    const body = Object.fromEntries(new FormData(form))
    body.requirements = String(body.requirements || '').split(',').map(value => value.trim()).filter(Boolean)
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await request('/opportunities', { method: 'POST', body })
      form.reset()
      await load()
      setNotice('Opportunity created.')
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setBusy(false)
    }
  }

  async function updateOpportunity(event, opportunity) {
    event.preventDefault()
    const form = event.currentTarget
    const body = Object.fromEntries(new FormData(form))
    body.requirements = String(body.requirements || '').split(',').map(value => value.trim()).filter(Boolean)
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await request(`/opportunities/${opportunity._id}`, { method: 'PATCH', body })
      setEditingId('')
      await load()
      setNotice('Opportunity updated.')
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Organization workspace</span>
          <h1>Employer dashboard</h1>
          <p>Maintain your organization and publish opportunities.</p>
        </div>
      </div>
      {error && <div className="state-card error" role="alert">{error} <button className="text-link" onClick={() => load(true)}>Retry</button></div>}
      {notice && <p className="status-note" role="status">{notice}</p>}
      {loading && <div className="state-card" role="status">Loading organization workspace…</div>}
      {!loading && <>
        <div className="dashboard-summary">
          <article>
            <small>Published roles</small>
            <strong>{publishedCount}</strong>
            <span>Currently published opportunities</span>
          </article>
        </div>
        <form className="auth-card profile-form" onSubmit={saveOrganization}>
          <h2>Organization profile</h2>
          <label>Organization name<input name="name" defaultValue={organization.name || ''} required /></label>
          <label>Description<textarea name="description" defaultValue={organization.description || ''} /></label>
          <label>Industry<input name="industry" defaultValue={organization.industry || ''} /></label>
          <label>Location<input name="location" defaultValue={organization.location || ''} /></label>
          <label>Website<input name="website" type="url" defaultValue={organization.website || ''} /></label>
          <label>Organization size<select name="size" defaultValue={organization.size || '1-10'}><option>1-10</option><option>11-50</option><option>51-200</option><option>201-500</option><option>501+</option></select></label>
          <button className="button primary" disabled={busy}>{hasOrganization ? 'Save organization' : 'Create organization'}</button>
        </form>

        <form className="auth-card tool-form" onSubmit={createOpportunity}>
          <h2>Create an opportunity</h2>
          <label>Title<input name="title" minLength="3" maxLength="150" required /></label>
          <label>Description<textarea name="description" minLength="20" maxLength="5000" required /></label>
          <label>Category<input name="category" maxLength="100" required /></label>
          <label>Location<input name="location" maxLength="150" required /></label>
          <label>Type<select name="type"><option value="internship">Internship</option><option value="entry-level">Entry-level</option><option value="part-time">Part-time</option><option value="full-time">Full-time</option><option value="contract">Contract</option></select></label>
          <label>Application deadline<input type="datetime-local" name="applicationDeadline" required /></label>
          <label>Requirements <small>Comma-separated</small><input name="requirements" /></label>
          <label>Status<select name="status"><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label>
          <button className="button primary" disabled={busy || !hasOrganization}>Create opportunity</button>
          {!hasOrganization && <small>Save an organization profile first.</small>}
        </form>

        <section className="dashboard-panel employer-list">
          <h2>Your opportunities</h2>
          {!opportunities.length ? <p className="empty-copy">No opportunities posted yet.</p> : opportunities.map(item => (
            <article className="request-card" key={item._id}>
              <div>
                <span className="status-badge">{item.status}</span>
                <h3>{item.title}</h3>
                <p>{item.location} · {item.type}</p>
                <button className="button secondary" type="button" onClick={() => setEditingId(editingId === item._id ? '' : item._id)}>
                  {editingId === item._id ? 'Close editor' : 'Edit / publish'}
                </button>
              </div>
              {editingId === item._id && <form className="tool-form opportunity-editor" onSubmit={event => updateOpportunity(event, item)}>
                <label>Title<input name="title" defaultValue={item.title} minLength="3" maxLength="150" required /></label>
                <label>Description<textarea name="description" defaultValue={item.description} minLength="20" maxLength="5000" required /></label>
                <label>Category<input name="category" defaultValue={item.category} maxLength="100" required /></label>
                <label>Location<input name="location" defaultValue={item.location} maxLength="150" required /></label>
                <label>Type<select name="type" defaultValue={item.type}><option value="internship">Internship</option><option value="entry-level">Entry-level</option><option value="part-time">Part-time</option><option value="full-time">Full-time</option><option value="contract">Contract</option></select></label>
                <label>Application deadline<input type="datetime-local" name="applicationDeadline" defaultValue={toDateTimeLocal(item.applicationDeadline)} required /></label>
                <label>Requirements <small>Comma-separated</small><input name="requirements" defaultValue={(item.requirements || []).join(', ')} /></label>
                <label>Publication status<select name="status" defaultValue={item.status}><option value="draft">Draft</option><option value="published">Published</option><option value="closed">Closed</option></select></label>
                <button className="button primary" disabled={busy}>Save changes</button>
              </form>}
            </article>
          ))}
        </section>
      </>}
    </main>
  )
}
