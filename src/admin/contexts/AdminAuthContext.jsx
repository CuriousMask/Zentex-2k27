import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  authLogin,
  authLogout,
  authRefresh,
  configureAdminApi,
} from '../../services/adminApi.js'

/**
 * AdminAuthContext — holds admin identity + in-memory access token.
 *
 * Token storage contract:
 *  - accessToken lives in a useRef (mutable, synchronous) so apiFetch can read
 *    it without being inside a React render cycle.
 *  - admin identity is in useState so the UI re-renders on login/logout.
 *  - Neither token nor admin data ever touch localStorage or sessionStorage.
 */

const AdminAuthContext = createContext(null)

const PROACTIVE_REFRESH_MS = 14 * 60 * 1000 // refresh 1 min before 15-min expiry

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const accessTokenRef = useRef(null)
  const refreshTimerRef = useRef(null)

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current)
      refreshTimerRef.current = null
    }
  }, [])

  const setSession = useCallback(({ accessToken, admin: adminData }) => {
    accessTokenRef.current = accessToken
    setAdmin(adminData)
  }, [])

  const clearSession = useCallback(() => {
    accessTokenRef.current = null
    setAdmin(null)
    clearRefreshTimer()
  }, [clearRefreshTimer])

  // Exposed to apiFetch so it can read the token synchronously.
  const getAccessToken = useCallback(() => accessTokenRef.current, [])

  // Called by apiFetch when both original and retry requests return 401.
  const onAuthFailure = useCallback(() => {
    clearSession()
  }, [clearSession])

  // Wire apiFetch dependency injection once.
  useEffect(() => {
    configureAdminApi({ getAccessToken, onAuthFailure })
  }, [getAccessToken, onAuthFailure])

  // Proactive background refresh — fires every PROACTIVE_REFRESH_MS while logged in.
  const startProactiveRefresh = useCallback(() => {
    clearRefreshTimer()
    refreshTimerRef.current = setInterval(async () => {
      try {
        const result = await authRefresh()
        if (result?.accessToken) {
          accessTokenRef.current = result.accessToken
          if (result.admin) setAdmin(result.admin)
        } else {
          clearSession()
        }
      } catch {
        clearSession()
      }
    }, PROACTIVE_REFRESH_MS)
  }, [clearRefreshTimer, clearSession])

  // On mount: attempt to restore the session via the refresh cookie.
  useEffect(() => {
    let cancelled = false
    async function restoreSession() {
      try {
        const result = await authRefresh()
        if (!cancelled && result?.accessToken) {
          setSession({ accessToken: result.accessToken, admin: result.admin })
          startProactiveRefresh()
        }
      } catch {
        // Cookie absent or expired — remain logged out.
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    restoreSession()
    return () => {
      cancelled = true
    }
  }, [setSession, startProactiveRefresh])

  // Cleanup timer on unmount.
  useEffect(() => () => clearRefreshTimer(), [clearRefreshTimer])

  const login = useCallback(
    async ({ identifier, password }) => {
      const result = await authLogin({ identifier, password })
      setSession({ accessToken: result.accessToken, admin: result.admin })
      startProactiveRefresh()
      return result
    },
    [setSession, startProactiveRefresh],
  )

  const logout = useCallback(async () => {
    clearRefreshTimer()
    await authLogout()
    clearSession()
  }, [clearRefreshTimer, clearSession])

  const value = {
    admin,
    isLoading,
    getAccessToken,
    login,
    logout,
  }

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  }
  return context
}
