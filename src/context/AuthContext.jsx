import { useCallback, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '../features/auth/api/authApi'
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../lib/axios'
import { AuthContext } from './authContextValue'

const AUTH_ME_QUERY_KEY = ['auth', 'me']

/**
 * Provides authenticated user state, onboarding status, and session helpers.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [hasToken, setHasToken] = useState(() => Boolean(getAccessToken()))

  const { data: meData, isLoading: isMeLoading } = useQuery({
    queryKey: AUTH_ME_QUERY_KEY,
    queryFn: async () => {
      try {
        return await authApi.getMe()
      } catch (error) {
        if (error?.response?.status === 401) {
          clearAccessToken()
          return null
        }
        throw error
      }
    },
    enabled: hasToken,
    retry: false,
  })

  const establishSession = useCallback(
    (authResponse, rememberMe = false) => {
      const token = authResponse?.accessToken || authResponse?.token
      if (token) {
        setAccessToken(token, rememberMe)
        setHasToken(true)
      }

      if (authResponse?.user) {
        queryClient.setQueryData(AUTH_ME_QUERY_KEY, {
          user: authResponse.user,
          onboarding: authResponse.onboarding || null,
        })
      } else {
        queryClient.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY })
      }
    },
    [queryClient],
  )

  const refreshMe = useCallback(() => {
    return queryClient.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY })
  }, [queryClient])

  const logout = useCallback(async () => {
    try {
      if (getAccessToken()) {
        await authApi.logout()
      }
    } finally {
      clearAccessToken()
      setHasToken(false)
      queryClient.clear()
    }
  }, [queryClient])

  const user = meData?.user || (meData?.id ? meData : null)
  const onboarding = meData?.onboarding || user?.onboarding || null

  const value = useMemo(
    () => ({
      user,
      onboarding,
      isAuthenticated: Boolean(user),
      isInitializing: hasToken && isMeLoading && !user,
      establishSession,
      refreshMe,
      logout,
    }),
    [
      user,
      onboarding,
      hasToken,
      isMeLoading,
      establishSession,
      refreshMe,
      logout,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
