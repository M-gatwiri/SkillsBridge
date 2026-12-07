import { useEffect, useState } from 'react'
import { getMe, hasSession, login, logout, register } from '../services/authService'
import AuthContext from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(hasSession)
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    if (!hasSession()) return
    let active = true
    getMe()
      .then((account) => active && setUser(account))
      .catch(() => {
        logout()
        if (active) setSessionError('Your session expired. Please log in again.')
      })
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  async function signIn(credentials) {
    const account = await login(credentials)
    setUser(account)
    setSessionError('')
    return account
  }

  async function signUp(credentials) {
    return register(credentials)
  }

  function signOut() {
    logout()
    setUser(null)
  }

  const value = {
    user,
    loading,
    sessionError,
    signIn,
    signUp,
    signOut,
    updateUser: setUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
