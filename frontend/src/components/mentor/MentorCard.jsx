export default function MentorCard({ mentor, match, onView }) {
  const profile = mentor?.mentor || mentor
  const user = profile.user || {}
  const expertise = profile.expertise || []

  return (
    <article className="mentor-card">
      <div className="mentor-avatar" aria-hidden="true">
        {user.name?.charAt(0)?.toUpperCase() || 'M'}
      </div>
      <div className="mentor-card-content">
        <div className="mentor-card-heading">
          <div>
            <h3>{user.name || 'Mentor'}</h3>
            <p>{user.headline || 'Career mentor'}</p>
          </div>
          {typeof match?.matchScore === 'number' && (
            <span className="match-score">{match.matchScore}% match</span>
          )}
        </div>
        <p className="mentor-bio">{profile.bio || 'No biography provided yet.'}</p>
        <div className="tag-list" aria-label="Mentor expertise">
          {expertise.slice(0, 4).map((item) => <span className="tag" key={item}>{item}</span>)}
        </div>
        <button type="button" className="button secondary" onClick={() => onView(profile._id)}>
          View profile
        </button>
      </div>
    </article>
  )
}
