'use client'

import { useState, useCallback, useEffect } from 'react'
import type { UserProfile } from '@/lib/spotify/types'
import {
  getUserProfile,
  setUserProfile,
  clearAuth,
  isTokenExpired,
  isDemoMode,
  clearDemo,
} from '@/lib/storage'

export function useSpotifyAuth() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage/sessionStorage reads must happen in useEffect to avoid SSR hydration mismatch
    setIsDemo(isDemoMode())
    const profile = getUserProfile()
    if (profile && !isTokenExpired()) {
      setUser(profile)
    } else if (profile && isTokenExpired()) {
      clearAuth()
    }
    setIsLoading(false)
  }, [])

  const login = useCallback(() => {
    window.location.href = '/api/auth/login'
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setUser(null)
    window.location.href = '/'
  }, [])

  const exitDemo = useCallback(() => {
    clearDemo()
    setIsDemo(false)
    window.location.href = '/'
  }, [])

  const saveUser = useCallback((profile: UserProfile) => {
    setUserProfile(profile)
    setUser(profile)
  }, [])

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    isDemo,
    login,
    logout,
    exitDemo,
    saveUser,
  }
}
