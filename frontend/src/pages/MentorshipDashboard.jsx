const requestStates = [
  { label: 'Pending', status: 'pending', description: 'Awaiting mentor response.' },
  { label: 'Accepted', status: 'accepted', description: 'Mentorship is active.' },
  { label: 'Rejected', status: 'rejected', description: 'The mentor declined this request.' },
  { label: 'Cancelled', status: 'cancelled', description: 'The request is no longer active.' },
]

export default function MentorshipDashboard() {
  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Mentorship dashboard</p>
          <h1>Your mentorships</h1>
          <p>Request and session management states will appear here after the mentorship backend is integrated.</p>
        </div>
      </section>

      <section className="status-grid" aria-label="Mentorship status states">
        {requestStates.map((item) => (
          <article className="status-card" key={item.status}>
            <span className={`status-badge ${item.status}`}>{item.label}</span>
            <p>{item.description}</p>
          </article>
        ))}
      </section>

      <div className="state-card">No mentorship requests are available in this interface yet.</div>
    </main>
  )
}
