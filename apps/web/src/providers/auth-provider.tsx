/**
 * AuthProvider — current user state and auth actions, backed by the real
 * API through HttpApiAdapter.
 *
 * - access token: in memory (token-store), never persisted;
 * - refresh token: httpOnly cookie handled by the API;
 * - on mount, the session is silently restored via the refresh cookie;
 * - on session expiry (401 after a failed refresh), the user is signed
 *   out everywhere.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { apiClient } from '@/lib/api/client'
import { onSessionExpired } from '@/lib/api/http'
import type { User } from '@/lib/api/types'

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  /** True while the silent session restore is running on app load. */
  isRestoring: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (fullName: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User | null) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isRestoring, setRestoring] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  // Silent session restore on first load.
  useEffect(() => {
    let cancelled = false

    void apiClient
      .restoreSession()
      .then((restored) => {
        if (!cancelled && restored) setUser(restored)
      })
      .catch(() => {
        // No active session — stay signed out.
      })
      .finally(() => {
        if (!cancelled) setRestoring(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Global sign-out when a request fails after a failed refresh.
  useEffect(
    () =>
      onSessionExpired(() => {
        setUser(null)
      }),
    [],
  )

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await apiClient.login({ email, password })
      setUser(response.user)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      setIsLoading(true)
      try {
        const response = await apiClient.register({
          fullName,
          email,
          password,
        })
        setUser(response.user)
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  const logout = useCallback(async () => {
    setIsLoading(true)
    try {
      await apiClient.logout()
    } finally {
      setUser(null)
      setIsLoading(false)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isRestoring,
        isLoading,
        login,
        register,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
