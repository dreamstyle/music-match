import type { UserProfile, MusicTaste } from '@/lib/spotify/types'

const KEYS = {
  USER_PROFILE: 'musicmatch_user_profile',
  MUSIC_TASTE: 'musicmatch_music_taste',
} as const

const DEMO_KEYS = {
  DEMO_PROFILE: 'musicmatch_demo_profile',
  DEMO_TASTE: 'musicmatch_demo_taste',
} as const

// ─── localStorage helpers (real user data) ───

function getItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

function removeItem(key: string): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(key)
}

export function getUserProfile(): UserProfile | null {
  return getItem<UserProfile>(KEYS.USER_PROFILE)
}

export function setUserProfile(profile: UserProfile): void {
  setItem(KEYS.USER_PROFILE, profile)
}

export function getMusicTaste(): MusicTaste | null {
  return getItem<MusicTaste>(KEYS.MUSIC_TASTE)
}

export function setMusicTaste(taste: MusicTaste): void {
  setItem(KEYS.MUSIC_TASTE, taste)
}

export function clearAuth(): void {
  removeItem(KEYS.USER_PROFILE)
  removeItem(KEYS.MUSIC_TASTE)
}

export function isTokenExpired(): boolean {
  const profile = getUserProfile()
  if (!profile) return true
  return Date.now() >= profile.tokenExpiresAt
}

// ─── sessionStorage helpers (demo data) ───

function getSessionItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function setSessionItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(key, JSON.stringify(value))
}

export function getDemoProfile(): UserProfile | null {
  return getSessionItem<UserProfile>(DEMO_KEYS.DEMO_PROFILE)
}

export function setDemoProfile(profile: UserProfile): void {
  setSessionItem(DEMO_KEYS.DEMO_PROFILE, profile)
}

export function getDemoTaste(): MusicTaste | null {
  return getSessionItem<MusicTaste>(DEMO_KEYS.DEMO_TASTE)
}

export function setDemoTaste(taste: MusicTaste): void {
  setSessionItem(DEMO_KEYS.DEMO_TASTE, taste)
}

export function clearDemo(): void {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem(DEMO_KEYS.DEMO_PROFILE)
  sessionStorage.removeItem(DEMO_KEYS.DEMO_TASTE)
}

export function isDemoMode(): boolean {
  return getDemoProfile() !== null
}
