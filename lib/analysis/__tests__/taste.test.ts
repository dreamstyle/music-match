import { describe, it, expect } from 'vitest'
import {
  mapArtist,
  mapTrack,
  aggregateGenres,
  computeAudioProfile,
  buildMusicTaste,
  getTastePersona,
} from '../taste'
import type {
  SpotifyArtist,
  SpotifyTrack,
  AudioProfile,
} from '@/lib/spotify/types'

function makeSpotifyArtist(
  overrides: Partial<SpotifyArtist> = {}
): SpotifyArtist {
  return {
    id: 'artist-1',
    name: 'Test Artist',
    genres: ['rock', 'pop'],
    popularity: 75,
    images: [{ url: 'https://example.com/img.jpg', height: 300, width: 300 }],
    ...overrides,
  }
}

function makeSpotifyTrack(overrides: Partial<SpotifyTrack> = {}): SpotifyTrack {
  return {
    id: 'track-1',
    name: 'Test Track',
    artists: [{ id: 'a1', name: 'Artist One' }],
    preview_url: 'https://example.com/preview.mp3',
    album: {
      id: 'album-1',
      name: 'Test Album',
      images: [
        { url: 'https://example.com/album.jpg', height: 300, width: 300 },
      ],
    },
    ...overrides,
  }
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

describe('mapArtist', () => {
  it('maps Spotify artist to domain Artist', () => {
    const spotify = makeSpotifyArtist()
    const result = mapArtist(spotify)

    expect(result).toEqual({
      id: 'artist-1',
      name: 'Test Artist',
      genres: ['rock', 'pop'],
      popularity: 75,
      imageUrl: 'https://example.com/img.jpg',
    })
  })

  it('sets imageUrl to null when no images', () => {
    const spotify = makeSpotifyArtist({ images: [] })
    expect(mapArtist(spotify).imageUrl).toBeNull()
  })
})

describe('mapTrack', () => {
  it('maps Spotify track to domain Track', () => {
    const spotify = makeSpotifyTrack()
    const result = mapTrack(spotify)

    expect(result).toEqual({
      id: 'track-1',
      name: 'Test Track',
      artistNames: ['Artist One'],
      previewUrl: 'https://example.com/preview.mp3',
      albumImageUrl: 'https://example.com/album.jpg',
    })
  })

  it('handles multiple artists', () => {
    const spotify = makeSpotifyTrack({
      artists: [
        { id: 'a1', name: 'Artist One' },
        { id: 'a2', name: 'Artist Two' },
      ],
    })
    expect(mapTrack(spotify).artistNames).toEqual(['Artist One', 'Artist Two'])
  })

  it('handles null preview_url', () => {
    const spotify = makeSpotifyTrack({ preview_url: null })
    expect(mapTrack(spotify).previewUrl).toBeNull()
  })

  it('prefers second image (300px) for albumImageUrl', () => {
    const spotify = makeSpotifyTrack({
      album: {
        id: 'album-1',
        name: 'Test Album',
        images: [
          { url: 'https://example.com/large.jpg', height: 640, width: 640 },
          { url: 'https://example.com/medium.jpg', height: 300, width: 300 },
          { url: 'https://example.com/small.jpg', height: 64, width: 64 },
        ],
      },
    })
    expect(mapTrack(spotify).albumImageUrl).toBe(
      'https://example.com/medium.jpg'
    )
  })

  it('falls back to first image when only one image exists', () => {
    const spotify = makeSpotifyTrack({
      album: {
        id: 'album-1',
        name: 'Test Album',
        images: [
          { url: 'https://example.com/only.jpg', height: 640, width: 640 },
        ],
      },
    })
    expect(mapTrack(spotify).albumImageUrl).toBe('https://example.com/only.jpg')
  })

  it('returns null albumImageUrl when album has no images', () => {
    const spotify = makeSpotifyTrack({
      album: { id: 'album-1', name: 'Test Album', images: [] },
    })
    expect(mapTrack(spotify).albumImageUrl).toBeNull()
  })
})

describe('aggregateGenres', () => {
  it('returns empty array for no artists', () => {
    expect(aggregateGenres([])).toEqual([])
  })

  it('returns empty array for artists with no genres', () => {
    const artists = [
      { id: '1', name: 'A', genres: [], popularity: 50, imageUrl: null },
    ]
    expect(aggregateGenres(artists)).toEqual([])
  })

  it('aggregates and sorts genres by frequency', () => {
    const artists = [
      {
        id: '1',
        name: 'A',
        genres: ['rock', 'pop'],
        popularity: 50,
        imageUrl: null,
      },
      {
        id: '2',
        name: 'B',
        genres: ['rock', 'jazz'],
        popularity: 50,
        imageUrl: null,
      },
      { id: '3', name: 'C', genres: ['rock'], popularity: 50, imageUrl: null },
    ]
    const result = aggregateGenres(artists)

    // rock appears 3 times, pop 1, jazz 1 = total 5
    expect(result[0].genre).toBe('rock')
    expect(result[0].score).toBe(60) // 3/5 * 100
    expect(result.length).toBe(3)
  })

  it('handles single artist with single genre', () => {
    const artists = [
      {
        id: '1',
        name: 'A',
        genres: ['electronic'],
        popularity: 50,
        imageUrl: null,
      },
    ]
    const result = aggregateGenres(artists)
    expect(result).toEqual([{ genre: 'electronic', score: 100 }])
  })
})

describe('computeAudioProfile', () => {
  it('computes popularity from artists average (normalized to 0-1)', () => {
    const artists = [
      { id: '1', name: 'A', genres: [], popularity: 80, imageUrl: null },
      { id: '2', name: 'B', genres: [], popularity: 60, imageUrl: null },
    ]
    const result = computeAudioProfile(artists, [])
    // (80+60)/2/100 = 0.7
    expect(result.popularity).toBeCloseTo(0.7)
  })

  it('computes diversity from unique genre count (capped at 1.0)', () => {
    const artists = [
      {
        id: '1',
        name: 'A',
        genres: ['rock', 'pop', 'indie', 'alt-rock'],
        popularity: 50,
        imageUrl: null,
      },
      {
        id: '2',
        name: 'B',
        genres: ['jazz', 'blues'],
        popularity: 50,
        imageUrl: null,
      },
    ]
    const result = computeAudioProfile(artists, [])
    // 6 unique genres / 20 = 0.3
    expect(result.diversity).toBeCloseTo(0.3)
  })

  it('computes mainstream from top 5 most popular artists', () => {
    const artists = [
      { id: '1', name: 'A', genres: ['pop'], popularity: 90, imageUrl: null },
      { id: '2', name: 'B', genres: ['rock'], popularity: 70, imageUrl: null },
      { id: '3', name: 'C', genres: ['indie'], popularity: 50, imageUrl: null },
    ]
    const result = computeAudioProfile(artists, [])
    // top 5 (all 3): sorted [90,70,50] → avg = 210/3/100 = 0.7
    expect(result.mainstream).toBeCloseTo(0.7)
  })

  it('returns defaults when no artists and no tracks', () => {
    const result = computeAudioProfile([], [])
    expect(result.popularity).toBe(0)
    expect(result.diversity).toBe(0)
    expect(result.mainstream).toBe(0.5)
    expect(result.freshness).toBeCloseTo(0.4) // 0.5 * 0.8
  })
})

describe('buildMusicTaste', () => {
  it('builds a complete MusicTaste object', () => {
    const artists = [makeSpotifyArtist()]
    const tracks = [makeSpotifyTrack()]

    const result = buildMusicTaste('user-123', artists, tracks)

    expect(result.userId).toBe('user-123')
    expect(result.topArtists).toHaveLength(1)
    expect(result.topTracks).toHaveLength(1)
    expect(result.topGenres.length).toBeGreaterThan(0)
    expect(result.audioProfile).toHaveProperty('popularity')
    expect(result.audioProfile).toHaveProperty('diversity')
    expect(result.audioProfile).toHaveProperty('mainstream')
    expect(result.audioProfile).toHaveProperty('freshness')
    expect(result.analyzedAt).toBeLessThanOrEqual(Date.now())
  })
})

describe('getTastePersona', () => {
  it('returns "Eclectic Explorer" for high diversity + low popularity', () => {
    const profile = makeAudioProfile({ diversity: 0.8, popularity: 0.3 })
    expect(getTastePersona(profile, 10)).toBe('Eclectic Explorer')
  })

  it('returns "Mainstream Maven" for high mainstream + low diversity', () => {
    const profile = makeAudioProfile({
      mainstream: 0.9,
      diversity: 0.2,
      popularity: 0.8,
    })
    expect(getTastePersona(profile, 10)).toBe('Mainstream Maven')
  })

  it('returns "Chart Chaser" for high popularity + low diversity', () => {
    const profile = makeAudioProfile({
      popularity: 0.8,
      diversity: 0.3,
      mainstream: 0.7,
    })
    expect(getTastePersona(profile, 10)).toBe('Chart Chaser')
  })

  it('returns "Trailblazer" for high freshness + high diversity', () => {
    const profile = makeAudioProfile({
      freshness: 0.8,
      diversity: 0.7,
      popularity: 0.5,
    })
    expect(getTastePersona(profile, 10)).toBe('Trailblazer')
  })

  it('returns "Underground Scout" for high diversity + low mainstream', () => {
    const profile = makeAudioProfile({
      diversity: 0.7,
      mainstream: 0.3,
      popularity: 0.5,
      freshness: 0.5,
    })
    expect(getTastePersona(profile, 10)).toBe('Underground Scout')
  })

  it('returns "Curious Ear" for moderate-high freshness', () => {
    const profile = makeAudioProfile({
      freshness: 0.65,
      diversity: 0.5,
      popularity: 0.5,
      mainstream: 0.5,
    })
    expect(getTastePersona(profile, 10)).toBe('Curious Ear')
  })

  it('returns "Genre Hopper" for moderate-high diversity', () => {
    const profile = makeAudioProfile({
      diversity: 0.55,
      freshness: 0.5,
      popularity: 0.5,
      mainstream: 0.5,
    })
    expect(getTastePersona(profile, 10)).toBe('Genre Hopper')
  })

  it('returns "Deep Diver" for very few genres', () => {
    const profile = makeAudioProfile({
      diversity: 0.4,
      freshness: 0.4,
      popularity: 0.5,
      mainstream: 0.5,
    })
    expect(getTastePersona(profile, 3)).toBe('Deep Diver')
  })

  it('returns "Pop Connoisseur" for moderate-high mainstream', () => {
    const profile = makeAudioProfile({
      mainstream: 0.65,
      diversity: 0.4,
      freshness: 0.4,
      popularity: 0.5,
    })
    expect(getTastePersona(profile, 8)).toBe('Pop Connoisseur')
  })

  it('returns "Music Enthusiast" as fallback', () => {
    const profile = makeAudioProfile({
      mainstream: 0.5,
      diversity: 0.4,
      freshness: 0.4,
      popularity: 0.5,
    })
    expect(getTastePersona(profile, 8)).toBe('Music Enthusiast')
  })

  it('returns a string for all profiles (never undefined)', () => {
    const profiles = [
      makeAudioProfile({ diversity: 0.9, popularity: 0.1 }),
      makeAudioProfile({ mainstream: 0.95, diversity: 0.1 }),
      makeAudioProfile(),
    ]
    for (const profile of profiles) {
      const result = getTastePersona(profile, 10)
      expect(typeof result).toBe('string')
      expect(result.length).toBeGreaterThan(0)
    }
  })
})
