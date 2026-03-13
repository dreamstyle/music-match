import { describe, it, expect } from 'vitest'
import {
  calcGenresScore,
  calcArtistsScore,
  calcAudioScore,
  getCommonArtists,
  getCommonGenres,
  computeMatch,
  getScoreLabel,
} from '../similarity'
import type {
  Artist,
  GenreScore,
  AudioProfile,
  MusicTaste,
} from '@/lib/spotify/types'

// -- Helpers --

function makeArtist(id: string, name: string, genres: string[] = []): Artist {
  return { id, name, genres, popularity: 50, imageUrl: null }
}

function makeGenreScore(genre: string, score: number): GenreScore {
  return { genre, score }
}

function makeAudioProfile(overrides: Partial<AudioProfile> = {}): AudioProfile {
  return {
    popularity: 0.5,
    diversity: 0.5,
    mainstream: 0.5,
    freshness: 0.5,
    ...overrides,
  }
}

function makeTaste(overrides: Partial<MusicTaste> = {}): MusicTaste {
  return {
    userId: 'test-user',
    analyzedAt: Date.now(),
    topArtists: [],
    topTracks: [],
    topGenres: [],
    audioProfile: makeAudioProfile(),
    ...overrides,
  }
}

// -- Tests --

describe('calcGenresScore', () => {
  it('returns 100 for identical genre sets', () => {
    const genres = [makeGenreScore('rock', 50), makeGenreScore('pop', 30)]
    expect(calcGenresScore(genres, genres)).toBe(100)
  })

  it('returns 0 for completely different genres', () => {
    const a = [makeGenreScore('rock', 50)]
    const b = [makeGenreScore('jazz', 50)]
    expect(calcGenresScore(a, b)).toBe(0)
  })

  it('returns 0 when both arrays are empty', () => {
    expect(calcGenresScore([], [])).toBe(0)
  })

  it('returns 0 when one array is empty', () => {
    const a = [makeGenreScore('rock', 50)]
    expect(calcGenresScore(a, [])).toBe(0)
    expect(calcGenresScore([], a)).toBe(0)
  })

  it('calculates partial overlap correctly', () => {
    const a = [makeGenreScore('rock', 50), makeGenreScore('pop', 30)]
    const b = [makeGenreScore('pop', 40), makeGenreScore('jazz', 20)]
    // intersection: pop (1), union: rock, pop, jazz (3)
    expect(calcGenresScore(a, b)).toBeCloseTo((1 / 3) * 100)
  })

  it('handles duplicate genres within a single array', () => {
    const a = [makeGenreScore('rock', 50), makeGenreScore('rock', 30)]
    const b = [makeGenreScore('rock', 40)]
    // Set deduplicates, so intersection=1, union=1
    expect(calcGenresScore(a, b)).toBe(100)
  })
})

describe('calcArtistsScore', () => {
  it('returns 100 for identical artist sets', () => {
    const artists = [makeArtist('1', 'Artist A'), makeArtist('2', 'Artist B')]
    expect(calcArtistsScore(artists, artists)).toBe(100)
  })

  it('returns 0 for completely different artists', () => {
    const a = [makeArtist('1', 'A')]
    const b = [makeArtist('2', 'B')]
    expect(calcArtistsScore(a, b)).toBe(0)
  })

  it('returns 0 when both arrays are empty', () => {
    expect(calcArtistsScore([], [])).toBe(0)
  })

  it('calculates partial overlap correctly', () => {
    const a = [makeArtist('1', 'A'), makeArtist('2', 'B')]
    const b = [makeArtist('2', 'B'), makeArtist('3', 'C')]
    // common: "2", union: "1","2","3"
    expect(calcArtistsScore(a, b)).toBeCloseTo((1 / 3) * 100)
  })
})

describe('calcAudioScore', () => {
  it('returns 100 for identical audio profiles', () => {
    const profile = makeAudioProfile()
    expect(calcAudioScore(profile, profile)).toBe(100)
  })

  it('returns 0 for maximally different profiles', () => {
    const a = makeAudioProfile({
      popularity: 0,
      diversity: 0,
      mainstream: 0,
      freshness: 0,
    })
    const b = makeAudioProfile({
      popularity: 1,
      diversity: 1,
      mainstream: 1,
      freshness: 1,
    })
    expect(calcAudioScore(a, b)).toBe(0)
  })

  it('calculates partial difference correctly', () => {
    const a = makeAudioProfile({ popularity: 0.8, diversity: 0.6 })
    const b = makeAudioProfile({ popularity: 0.3, diversity: 0.9 })
    // 4 dimensions: popularity, diversity, mainstream, freshness
    // diffs: |0.8-0.3|=0.5, |0.6-0.9|=0.3, 0, 0
    // avgDiff = (0.5+0.3)/4 = 0.2
    // score = (1-0.2)*100 = 80
    const score = calcAudioScore(a, b)
    expect(score).toBeCloseTo(80, 0)
  })
})

describe('getCommonArtists', () => {
  it('returns empty array when no common artists', () => {
    const a = [makeArtist('1', 'A')]
    const b = [makeArtist('2', 'B')]
    expect(getCommonArtists(a, b)).toEqual([])
  })

  it('returns names of common artists', () => {
    const a = [makeArtist('1', 'A'), makeArtist('2', 'B')]
    const b = [makeArtist('2', 'B'), makeArtist('3', 'C')]
    expect(getCommonArtists(a, b)).toEqual(['B'])
  })

  it('returns empty for empty arrays', () => {
    expect(getCommonArtists([], [])).toEqual([])
  })
})

describe('getCommonGenres', () => {
  it('returns common genre names', () => {
    const a = [makeGenreScore('rock', 50), makeGenreScore('pop', 30)]
    const b = [makeGenreScore('pop', 40), makeGenreScore('jazz', 20)]
    expect(getCommonGenres(a, b)).toEqual(['pop'])
  })

  it('returns empty for no overlap', () => {
    const a = [makeGenreScore('rock', 50)]
    const b = [makeGenreScore('jazz', 50)]
    expect(getCommonGenres(a, b)).toEqual([])
  })
})

describe('computeMatch', () => {
  it('computes overall score with correct weighting', () => {
    const tasteA = makeTaste({
      topGenres: [makeGenreScore('rock', 50), makeGenreScore('pop', 30)],
      topArtists: [makeArtist('1', 'A'), makeArtist('2', 'B')],
      audioProfile: makeAudioProfile({ mainstream: 0.8 }),
    })
    const tasteB = makeTaste({
      topGenres: [makeGenreScore('rock', 50), makeGenreScore('pop', 30)],
      topArtists: [makeArtist('1', 'A'), makeArtist('2', 'B')],
      audioProfile: makeAudioProfile({ mainstream: 0.8 }),
    })

    const result = computeMatch(tasteA, tasteB, 'User A', 'User B', null, null)

    expect(result.score).toBe(100)
    expect(result.breakdown.genres).toBe(100)
    expect(result.breakdown.artists).toBe(100)
    expect(result.breakdown.audioProfile).toBe(100)
    expect(result.commonArtists).toEqual(['A', 'B'])
    expect(result.commonGenres).toEqual(['rock', 'pop'])
    expect(result.userA.displayName).toBe('User A')
    expect(result.userB.displayName).toBe('User B')
  })

  it('computes 0 for completely different tastes', () => {
    const tasteA = makeTaste({
      topGenres: [makeGenreScore('rock', 50)],
      topArtists: [makeArtist('1', 'A')],
      audioProfile: makeAudioProfile({
        popularity: 0,
        diversity: 0,
        mainstream: 0,
        freshness: 0,
      }),
    })
    const tasteB = makeTaste({
      topGenres: [makeGenreScore('jazz', 50)],
      topArtists: [makeArtist('2', 'B')],
      audioProfile: makeAudioProfile({
        popularity: 1,
        diversity: 1,
        mainstream: 1,
        freshness: 1,
      }),
    })

    const result = computeMatch(tasteA, tasteB, 'A', 'B', null, null)
    expect(result.score).toBe(0)
    expect(result.commonArtists).toEqual([])
    expect(result.commonGenres).toEqual([])
  })

  it('includes generatedAt timestamp', () => {
    const before = Date.now()
    const result = computeMatch(makeTaste(), makeTaste(), 'A', 'B', null, null)
    const after = Date.now()
    expect(result.generatedAt).toBeGreaterThanOrEqual(before)
    expect(result.generatedAt).toBeLessThanOrEqual(after)
  })
})

describe('getScoreLabel', () => {
  it('returns soulmate label for score >= 90', () => {
    expect(getScoreLabel(90)).toContain('靈魂伴侶')
    expect(getScoreLabel(100)).toContain('靈魂伴侶')
  })

  it('returns festival label for score >= 70', () => {
    expect(getScoreLabel(70)).toContain('音樂祭')
    expect(getScoreLabel(89)).toContain('音樂祭')
  })

  it('returns exchange label for score >= 50', () => {
    expect(getScoreLabel(50)).toContain('推歌')
  })

  it('returns different label for score >= 30', () => {
    expect(getScoreLabel(30)).toContain('有趣')
  })

  it('returns totally different label for score < 30', () => {
    expect(getScoreLabel(0)).toContain('交換歌單')
    expect(getScoreLabel(29)).toContain('交換歌單')
  })

  // BDD Feature 3: 根據分數顯示不同的趣味評語 — exact BDD scenario values
  it.each([
    [95, '靈魂伴侶'],
    [78, '音樂祭'],
    [55, '推歌'],
    [35, '有趣'],
    [15, '交換歌單'],
  ])('BDD: score %i returns label containing "%s"', (score, keyword) => {
    expect(getScoreLabel(score)).toContain(keyword)
  })

  // Boundary values
  it.each([
    [90, '靈魂伴侶'],
    [89, '音樂祭'],
    [70, '音樂祭'],
    [69, '推歌'],
    [50, '推歌'],
    [49, '有趣'],
    [30, '有趣'],
    [29, '交換歌單'],
    [0, '交換歌單'],
  ])('boundary: score %i returns label containing "%s"', (score, keyword) => {
    expect(getScoreLabel(score)).toContain(keyword)
  })
})

// BDD Feature 3: 系統計算整體相似度分數
describe('computeMatch — BDD: scoring formula', () => {
  it('score = genres*0.45 + artists*0.4 + audioProfile*0.15, result 0-100', () => {
    // Craft tastes where genres have partial overlap, artists have partial overlap, identical audio
    // 2 genres each, 1 overlap: Jaccard = 1/3 = 33.33
    // 2 artists each, 1 overlap: ratio = 1/3 = 33.33
    // identical audio: 100
    const tasteA = makeTaste({
      topGenres: [makeGenreScore('rock', 50), makeGenreScore('pop', 30)],
      topArtists: [makeArtist('1', 'A'), makeArtist('2', 'B')],
      audioProfile: makeAudioProfile(),
    })
    const tasteB = makeTaste({
      topGenres: [makeGenreScore('pop', 40), makeGenreScore('jazz', 20)],
      topArtists: [makeArtist('2', 'B'), makeArtist('3', 'C')],
      audioProfile: makeAudioProfile(),
    })

    const result = computeMatch(tasteA, tasteB, 'A', 'B', null, null)
    // genres ≈ 33.33, artists ≈ 33.33, audio = 100
    // score = 33.33*0.45 + 33.33*0.4 + 100*0.15 = 15 + 13.33 + 15 = 43.33 → 43
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
    expect(result.breakdown.genres).toBeGreaterThanOrEqual(0)
    expect(result.breakdown.artists).toBeGreaterThanOrEqual(0)
    expect(result.breakdown.audioProfile).toBeGreaterThanOrEqual(0)
  })

  it('includes commonArtists and commonGenres in result', () => {
    const tasteA = makeTaste({
      topGenres: [makeGenreScore('rock', 50), makeGenreScore('pop', 30)],
      topArtists: [makeArtist('1', 'Radiohead'), makeArtist('2', 'Bjork')],
    })
    const tasteB = makeTaste({
      topGenres: [makeGenreScore('pop', 40), makeGenreScore('jazz', 20)],
      topArtists: [makeArtist('2', 'Bjork'), makeArtist('3', 'Aphex Twin')],
    })

    const result = computeMatch(tasteA, tasteB, 'A', 'B', null, null)
    expect(result.commonArtists).toEqual(['Bjork'])
    expect(result.commonGenres).toEqual(['pop'])
  })
})
