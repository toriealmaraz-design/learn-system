import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getAuthState, signOut as apiSignOut, type AuthState, type ParentAccount } from './client'

type AuthContextValue = {
  parent: ParentAccount | null
  childProfiles: AuthState['childProfiles']
  snapshot: AuthState['snapshot']
  assignmentCount: number
  /** false while the initial /api/auth/me check is running. */
  ready: boolean
  /** true when DATABASE_URL is configured on the server. */
  cloudConfigured: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function loadAuth(): Promise<{ state: AuthState; configured: boolean }> {
  const result = await getAuthState()
  if (result.ok) {
    return {
      state: {
        parent: result.parent,
        childProfiles: result.childProfiles,
        snapshot: result.snapshot,
        assignmentCount: result.assignmentCount,
      },
      configured: true,
    }
  }
  return { state: { parent: null }, configured: result.configured !== false }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ parent: null })
  const [ready, setReady] = useState(false)
  const [cloudConfigured, setCloudConfigured] = useState(true)

  useEffect(() => {
    let active = true
    void loadAuth().then(({ state: next, configured }) => {
      if (!active) return
      setState(next)
      setCloudConfigured(configured)
      setReady(true)
    })
    return () => {
      active = false
    }
  }, [])

  const refresh = useCallback(async () => {
    const { state: next, configured } = await loadAuth()
    setState(next)
    setCloudConfigured(configured)
    setReady(true)
  }, [])

  const signOut = useCallback(async () => {
    await apiSignOut()
    setState({ parent: null })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      parent: state.parent,
      childProfiles: state.childProfiles,
      snapshot: state.snapshot,
      assignmentCount: state.assignmentCount ?? 0,
      ready,
      cloudConfigured,
      refresh,
      signOut,
    }),
    [state, ready, cloudConfigured, refresh, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
