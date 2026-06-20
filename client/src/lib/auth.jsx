import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { login as apiLogin, readStoredAuth, storeAuth, clearStoredAuth } from '@/lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => readStoredAuth())

  const login = useCallback(async (usuario, password) => {
    const data = await apiLogin(usuario, password)
    const session = { token: data.token, usuario: data.usuario }
    storeAuth(session)
    setAuth(session)
    return session
  }, [])

  const logout = useCallback(() => {
    clearStoredAuth()
    setAuth(null)
  }, [])

  // El API client emite este evento cuando el token venció (401/403 en ruta protegida)
  useEffect(() => {
    const onExpired = () => logout()
    window.addEventListener('auth:expired', onExpired)
    return () => window.removeEventListener('auth:expired', onExpired)
  }, [logout])

  return (
    <AuthContext.Provider value={{ auth, isAuthenticated: !!auth?.token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
