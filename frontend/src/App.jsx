import { useState } from 'react'
import './App.css'
import MentorDiscoveryPage from './pages/MentorDiscoveryPage'
import MentorDetailsPage from './pages/MentorDetailsPage'
import MentorshipDashboard from './pages/MentorshipDashboard'

export default function App() {
  const [page, setPage] = useState('discover')
  const [selectedMentorId, setSelectedMentorId] = useState(null)

  const viewMentor = (mentorId) => {
    setSelectedMentorId(mentorId)
    setPage('detail')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button
          type="button"
          className="brand"
          onClick={() => setPage('discover')}
        >
          SkillBridge
        </button>
        <nav aria-label="Mentorship navigation">
          <button
            type="button"
            className={
              page === 'discover' || page === 'detail' ? 'nav-active' : ''
            }
            onClick={() => setPage('discover')}
          >
            Discover
          </button>
          <button
            type="button"
            className={page === 'dashboard' ? 'nav-active' : ''}
            onClick={() => setPage('dashboard')}
          >
            My mentorships
          </button>
        </nav>
      </header>

      {page === 'discover' && (
        <MentorDiscoveryPage onViewMentor={viewMentor} />
      )}
      {page === 'detail' && (
        <MentorDetailsPage
          mentorId={selectedMentorId}
          onBack={() => setPage('discover')}
        />
      )}
      {page === 'dashboard' && <MentorshipDashboard />}
    </div>
  )
}
