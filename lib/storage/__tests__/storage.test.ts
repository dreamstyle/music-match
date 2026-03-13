import { describe, it, expect, beforeEach } from 'vitest'
import {
  getUserProfile,
  setUserProfile,
  getMusicTaste,
  setMusicTaste,
  clearAuth,
  isTokenExpired,
  getDemoProfile,
  setDemoProfile,
  getDemoTaste,
  setDemoTaste,
  clearDemo,
  isDemoMode,
} from '../index'
import type { UserProfile, MusicTaste } from '@/lib/spotify/types'

// ─── Feature 5: 邊界情況與錯誤處理 — localStorage 相關 (BDD Scenarios) ───

function makeUserProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'user-123',
    displayName: 'Test User',
    imageUrl: null,
    accessToken: 'test-access-token',
    tokenExpiresAt: Date.now() + 3600_000,
    ...overrides,
  }
}

function makeMusicTaste(overrides: Partial<MusicTaste> = {}): MusicTaste {
  return {
    userId: 'user-123',
    analyzedAt: Date.now(),
    topArtists: [],
    topTracks: [],
    topGenres: [],
    audioProfile: {
      popularity: 0.5,
      diversity: 0.5,
      mainstream: 0.5,
      freshness: 0.5,
    },
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('getUserProfile / setUserProfile', () => {
  it('returns null when no profile is stored', () => {
    expect(getUserProfile()).toBeNull()
  })

  it('stores and retrieves a user profile', () => {
    const profile = makeUserProfile()
    setUserProfile(profile)
    const retrieved = getUserProfile()
    expect(retrieved).toEqual(profile)
  })

  it('overwrites existing profile', () => {
    setUserProfile(makeUserProfile({ displayName: 'Old' }))
    setUserProfile(makeUserProfile({ displayName: 'New' }))
    expect(getUserProfile()?.displayName).toBe('New')
  })
})

describe('getMusicTaste / setMusicTaste', () => {
  it('returns null when no taste data is stored', () => {
    expect(getMusicTaste()).toBeNull()
  })

  it('stores and retrieves music taste data', () => {
    const taste = makeMusicTaste()
    setMusicTaste(taste)
    const retrieved = getMusicTaste()
    expect(retrieved).toEqual(taste)
  })
})

describe('clearAuth', () => {
  it('removes both user profile and music taste from localStorage', () => {
    setUserProfile(makeUserProfile())
    setMusicTaste(makeMusicTaste())

    clearAuth()

    expect(getUserProfile()).toBeNull()
    expect(getMusicTaste()).toBeNull()
  })

  it('does not throw when localStorage is already empty', () => {
    expect(() => clearAuth()).not.toThrow()
  })

  it('does not affect demo data in sessionStorage', () => {
    setUserProfile(makeUserProfile({ displayName: 'Real User' }))
    setDemoProfile(makeUserProfile({ displayName: 'Demo User' }))

    clearAuth()

    expect(getUserProfile()).toBeNull()
    expect(getDemoProfile()?.displayName).toBe('Demo User')
  })
})

describe('isTokenExpired', () => {
  it('returns true when no profile exists', () => {
    expect(isTokenExpired()).toBe(true)
  })

  it('returns false when token has not expired', () => {
    setUserProfile(makeUserProfile({ tokenExpiresAt: Date.now() + 60_000 }))
    expect(isTokenExpired()).toBe(false)
  })

  it('returns true when token has expired', () => {
    setUserProfile(makeUserProfile({ tokenExpiresAt: Date.now() - 1000 }))
    expect(isTokenExpired()).toBe(true)
  })

  it('returns true when tokenExpiresAt is exactly now (edge case)', () => {
    const now = Date.now()
    setUserProfile(makeUserProfile({ tokenExpiresAt: now }))
    // Date.now() >= tokenExpiresAt means expired
    expect(isTokenExpired()).toBe(true)
  })
})

// BDD Feature 5: localStorage 中的資料格式損壞
describe('corrupted localStorage data', () => {
  it('returns null when stored MusicTaste is invalid JSON', () => {
    localStorage.setItem('musicmatch_music_taste', 'not valid json{{{')
    expect(getMusicTaste()).toBeNull()
  })

  it('returns null when stored UserProfile is invalid JSON', () => {
    localStorage.setItem('musicmatch_user_profile', '{broken')
    expect(getUserProfile()).toBeNull()
  })

  it('returns null when stored value is empty string', () => {
    localStorage.setItem('musicmatch_music_taste', '')
    expect(getMusicTaste()).toBeNull()
  })
})

// BDD Feature 5: localStorage 被使用者手動清除
describe('manual localStorage clear simulates logged-out state', () => {
  it('after clearing, isTokenExpired returns true (user appears logged out)', () => {
    setUserProfile(makeUserProfile())
    setMusicTaste(makeMusicTaste())

    localStorage.clear()

    expect(getUserProfile()).toBeNull()
    expect(getMusicTaste()).toBeNull()
    expect(isTokenExpired()).toBe(true)
  })
})

// ─── Demo mode: sessionStorage 隔離 ───

describe('getDemoProfile / setDemoProfile', () => {
  it('returns null when no demo profile is stored', () => {
    expect(getDemoProfile()).toBeNull()
  })

  it('stores and retrieves a demo profile from sessionStorage', () => {
    const profile = makeUserProfile({ displayName: 'Demo User' })
    setDemoProfile(profile)
    expect(getDemoProfile()).toEqual(profile)
  })
})

describe('getDemoTaste / setDemoTaste', () => {
  it('returns null when no demo taste is stored', () => {
    expect(getDemoTaste()).toBeNull()
  })

  it('stores and retrieves demo taste from sessionStorage', () => {
    const taste = makeMusicTaste({ userId: 'demo-user' })
    setDemoTaste(taste)
    expect(getDemoTaste()).toEqual(taste)
  })
})

describe('isDemoMode', () => {
  it('returns false when no demo profile exists', () => {
    expect(isDemoMode()).toBe(false)
  })

  it('returns true when demo profile exists in sessionStorage', () => {
    setDemoProfile(makeUserProfile({ displayName: 'Demo User' }))
    expect(isDemoMode()).toBe(true)
  })

  it('returns false after clearDemo is called', () => {
    setDemoProfile(makeUserProfile({ displayName: 'Demo User' }))
    clearDemo()
    expect(isDemoMode()).toBe(false)
  })
})

describe('clearDemo', () => {
  it('removes demo profile and taste from sessionStorage', () => {
    setDemoProfile(makeUserProfile({ displayName: 'Demo User' }))
    setDemoTaste(makeMusicTaste({ userId: 'demo-user' }))

    clearDemo()

    expect(getDemoProfile()).toBeNull()
    expect(getDemoTaste()).toBeNull()
  })

  it('does not throw when sessionStorage is already empty', () => {
    expect(() => clearDemo()).not.toThrow()
  })

  it('does not affect real user data in localStorage', () => {
    setUserProfile(makeUserProfile({ displayName: 'Real User' }))
    setDemoProfile(makeUserProfile({ displayName: 'Demo User' }))

    clearDemo()

    expect(getDemoProfile()).toBeNull()
    expect(getUserProfile()?.displayName).toBe('Real User')
  })
})

describe('demo and real data isolation', () => {
  it('real and demo data are stored independently', () => {
    setUserProfile(makeUserProfile({ displayName: 'Real User' }))
    setMusicTaste(makeMusicTaste({ userId: 'real-user' }))
    setDemoProfile(makeUserProfile({ displayName: 'Demo User' }))
    setDemoTaste(makeMusicTaste({ userId: 'demo-user' }))

    // Both are accessible simultaneously
    expect(getUserProfile()?.displayName).toBe('Real User')
    expect(getMusicTaste()?.userId).toBe('real-user')
    expect(getDemoProfile()?.displayName).toBe('Demo User')
    expect(getDemoTaste()?.userId).toBe('demo-user')
  })

  it('clearing real data does not affect demo data', () => {
    setUserProfile(makeUserProfile())
    setDemoProfile(makeUserProfile({ displayName: 'Demo' }))
    setDemoTaste(makeMusicTaste({ userId: 'demo' }))

    clearAuth()

    expect(getUserProfile()).toBeNull()
    expect(getDemoProfile()?.displayName).toBe('Demo')
    expect(getDemoTaste()?.userId).toBe('demo')
  })

  it('clearing demo data does not affect real data', () => {
    setUserProfile(makeUserProfile({ displayName: 'Real' }))
    setMusicTaste(makeMusicTaste({ userId: 'real' }))
    setDemoProfile(makeUserProfile())

    clearDemo()

    expect(getDemoProfile()).toBeNull()
    expect(getUserProfile()?.displayName).toBe('Real')
    expect(getMusicTaste()?.userId).toBe('real')
  })
})

describe('corrupted sessionStorage data', () => {
  it('returns null when stored demo profile is invalid JSON', () => {
    sessionStorage.setItem('musicmatch_demo_profile', '{broken')
    expect(getDemoProfile()).toBeNull()
  })

  it('returns null when stored demo taste is invalid JSON', () => {
    sessionStorage.setItem('musicmatch_demo_taste', 'not valid json')
    expect(getDemoTaste()).toBeNull()
  })
})
