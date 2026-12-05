import { useState } from 'react'
import { PageHeading } from '../layouts/LearnerLayout.jsx'

export default function AuthPage({ register, onSubmit, registered }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    const input = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setBusy(true)
    try {
      await onSubmit(input)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return <div className="mx-auto max-w-lg">
    <PageHeading title={register ? 'Create your account' : 'Log in'} />
    <form className="card grid gap-4" onSubmit={submit}>
      {registered && <p role="status" className="notice">Account created. Log in to continue.</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <fieldset disabled={busy} className="grid gap-4">
        {register && <label className="field">Full name<input className="control" name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>}
        <label className="field">Email<input className="control" name="email" type="email" autoComplete="email" required /></label>
        <label className="field">Password<input className="control" name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} required /></label>
        {register && <label className="field">Account type
          <select className="control" name="role">
            <option value="learner">Learner</option>
            <option value="mentor">Mentor</option>
            <option value="employer">Employer</option>
          </select>
        </label>}
        <button className="button" disabled={!onSubmit || busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
      </fieldset>
      <a className="text-link text-sm" href={register ? '#/login' : '#/register'}>{register ? 'Already have an account? Log in' : 'New to SkillBridge? Create an account'}</a>
    </form>
  </div>
}
