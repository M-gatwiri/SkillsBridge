import { useNavigate, useLocation } from 'react-router-dom'
import { roleDashboard } from './roles'
import { useAuth } from '../../context/useAuth'

export default function BackButton({ fallback, children = 'Back' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const from = location.state?.from
  const destination = from ? `${from.pathname}${from.search || ''}${from.hash || ''}` : fallback || roleDashboard(user?.role)

  function goBack() {
    if (location.key !== 'default' && window.history.length > 1) navigate(-1)
    else navigate(destination, { replace: true })
  }

  return <button type="button" className="back-button" onClick={goBack}>{children}</button>
}
