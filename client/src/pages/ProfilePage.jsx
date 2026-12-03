import { useCallback, useState } from 'react'
import LoadStatus from '../components/LoadStatus.jsx'
import { useLearnerStorage } from '../hooks/useLearnerStorage.js'
import { useLoad } from '../hooks/useLoad.js'
import { PageHeading } from '../layouts/LearnerLayout.jsx'
import { api } from '../services/api.js'

const fields = [
  ['name', 'Full name', 100],
  ['headline', 'Headline', 120],
  ['location', 'Location', 100],
  ['education', 'Education', 200],
]

function ProfileForm({ profile, token, userId }) {
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [experience, saveExperience] = useLearnerStorage(userId, 'experience', '')

  async function save(event) {
    event.preventDefault()
    const { experience, ...body } = Object.fromEntries(new FormData(event.currentTarget))
    body.careerInterests = [...new Set(body.careerInterests.split(',').map(value => value.trim()).filter(Boolean))]
    setBusy(true)
    setError('')
    setStatus('')
    try {
      await api('/users/me', { token, method: 'PATCH', body })
      try {
        saveExperience(experience)
        setStatus('Profile saved.')
      } catch {
        setError('Your main profile was saved. Browser storage could not save your experience.')
      }
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return <form className="card" onSubmit={save}>
    <fieldset className="grid gap-4 md:grid-cols-2" disabled={busy}>
      {fields.map(([name, label, maxLength]) => <label className="field" key={name}>{label}
        <input className="control" name={name} defaultValue={profile[name]} maxLength={maxLength} minLength={name === 'name' ? 2 : undefined} required={name === 'name'} />
      </label>)}
      <label className="field">Email<input className="control" type="email" value={profile.email} readOnly /></label>
      <label className="field">Career interests (comma-separated)
        <input className="control" name="careerInterests" defaultValue={profile.careerInterests?.join(', ')} />
      </label>
      <label className="field md:col-span-2">Bio<textarea className="control" name="bio" rows={3} maxLength={500} defaultValue={profile.bio} /></label>
      <label className="field md:col-span-2">Experience (saved in this browser)
        <textarea className="control" name="experience" rows={3} maxLength={1000} defaultValue={experience} />
      </label>
      <div><button className="button">{busy ? 'Saving…' : 'Save profile'}</button></div>
    </fieldset>
    {status && <p className="notice mt-4" role="status">{status}</p>}
    {error && <p className="error mt-4" role="alert">{error}</p>}
  </form>
}

export default function ProfilePage({ token, user }) {
  const load = useCallback(signal => api('/users/me', { token, signal }), [token])
  const state = useLoad(load)
  return <>
    <PageHeading title="My profile">Keep your education, interests and experience up to date.</PageHeading>
    <LoadStatus {...state} />
    {state.data && <ProfileForm profile={state.data.user} token={token} userId={user.id} />}
  </>
}
