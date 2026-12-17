import { useCallback, useEffect, useState } from 'react'
import {
  fetchCurrentUserApi,
  getSavedSession,
  getStoredToken,
  logoutSession,
} from '../services/taskApi'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => getSavedSession())

  const login = useCallback((user) => {
    setCurrentUser(user)
  }, [])

  const logout = useCallback(() => {
    logoutSession()
    setCurrentUser(null)
  }, [])

  useEffect(() => {
    const token = getStoredToken()
    if (!token) return

    let cancelled = false
    fetchCurrentUserApi()
      .then((user) => {
        if (!cancelled && user) {
          setCurrentUser(user)
        }
      })
      .catch((err) => {
        if (!cancelled && err.status === 401) {
          logoutSession()
          setCurrentUser(null)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
