import { createContext, useContext, useState, useCallback } from 'react'
import * as api from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // JWT stored in memory only — never localStorage (per PRD §3.2 security)
  const [user, setUser] = useState(null)

  const login = useCallback(async (username, password) => {
    const data = await api.login(username, password) // throws on error
    api.setAuthToken(data.token)
    setUser({ ...data.user, token: data.token })
    return data.user
  }, [])

  const logout = useCallback(() => {
    api.clearAuthToken()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
