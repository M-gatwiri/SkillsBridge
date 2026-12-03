export default function LoadStatus({ loading, error, retry }) {
  if (loading) return <p role="status">Loading…</p>
  if (error) return <p className="error" role="alert">{error}{' '}
    <button type="button" className="text-link" onClick={retry}>Retry</button>
  </p>
  return null
}
