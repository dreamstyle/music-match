import { describe, it, expect } from 'vitest'
import {
  encodeTasteForShare,
  decodeTasteFromShare,
  buildShareUrl,
} from '../share'
import type { MusicTaste } from '@/lib/spotify/types'

function makeMusicTaste(): MusicTaste {
  return {
    userId: 'user-1',
    analyzedAt: 1700000000000,
    topArtists: [
      {
        id: 'a1',
        name: 'Test Artist',
        genres: ['rock'],
        popularity: 80,
        imageUrl: null,
      },
    ],
    topTracks: [
      {
        id: 't1',
        name: 'Test Track',
        artistNames: ['Test Artist'],
        previewUrl: null,
        albumImageUrl: null,
      },
    ],
    topGenres: [{ genre: 'rock', score: 100 }],
    audioProfile: {
      popularity: 0.4,
      diversity: 0.2,
      mainstream: 0.6,
      freshness: 0.5,
    },
  }
}

describe('encodeTasteForShare / decodeTasteFromShare', () => {
  it('roundtrips a MusicTaste correctly', () => {
    const taste = makeMusicTaste()
    const encoded = encodeTasteForShare(taste)
    const decoded = decodeTasteFromShare(encoded)

    expect(decoded).not.toBeNull()
    expect(decoded!.userId).toBe(taste.userId)
    expect(decoded!.topArtists).toEqual(taste.topArtists)
    expect(decoded!.audioProfile).toEqual(taste.audioProfile)
  })

  it('returns null for invalid base64', () => {
    expect(decodeTasteFromShare('not-valid-base64!!!')).toBeNull()
  })

  it('returns null for valid base64 but invalid JSON', () => {
    const encoded = Buffer.from('not json', 'utf-8').toString('base64')
    expect(decodeTasteFromShare(encoded)).toBeNull()
  })

  it('returns null for valid JSON but invalid schema', () => {
    const encoded = Buffer.from(
      JSON.stringify({ foo: 'bar' }),
      'utf-8'
    ).toString('base64')
    expect(decodeTasteFromShare(encoded)).toBeNull()
  })

  it('handles unicode characters in artist names', () => {
    const taste = makeMusicTaste()
    taste.topArtists[0].name = 'YOASOBI'
    const encoded = encodeTasteForShare(taste)
    const decoded = decodeTasteFromShare(encoded)
    expect(decoded!.topArtists[0].name).toBe('YOASOBI')
  })
})

// BDD Feature 5: 分享連結中的 data 參數被截斷
describe('truncated / corrupted share data', () => {
  it('returns null for truncated base64 (BDD: data 參數被截斷)', () => {
    const taste = makeMusicTaste()
    const encoded = encodeTasteForShare(taste)
    // Truncate to half
    const truncated = encoded.slice(0, Math.floor(encoded.length / 2))
    expect(decodeTasteFromShare(truncated)).toBeNull()
  })

  it('returns null for empty string', () => {
    expect(decodeTasteFromShare('')).toBeNull()
  })

  it('returns null when audioProfile is missing required fields', () => {
    const incomplete = {
      userId: 'u1',
      analyzedAt: 1700000000000,
      topArtists: [],
      topTracks: [],
      topGenres: [],
      audioProfile: { popularity: 0.5 }, // missing other fields
    }
    const encoded = Buffer.from(JSON.stringify(incomplete), 'utf-8').toString(
      'base64'
    )
    expect(decodeTasteFromShare(encoded)).toBeNull()
  })
})

// BDD Feature 3: 分享連結包含完整的品味資料
describe('buildShareUrl', () => {
  it('builds a URL with /match?data= path', () => {
    const taste = makeMusicTaste()
    const url = buildShareUrl(taste)

    expect(url).toContain('/match?data=')
    expect(url).toContain('http://localhost:3000')
  })

  it('contains decodable data with all MusicTaste fields', () => {
    const taste = makeMusicTaste()
    const url = buildShareUrl(taste)
    const data = new URL(url).searchParams.get('data')
    expect(data).not.toBeNull()

    const decoded = decodeTasteFromShare(data!)
    expect(decoded).not.toBeNull()
    expect(decoded!.userId).toBe(taste.userId)
    expect(decoded!.topArtists).toEqual(taste.topArtists)
    expect(decoded!.topTracks).toEqual(taste.topTracks)
    expect(decoded!.topGenres).toEqual(taste.topGenres)
    expect(decoded!.audioProfile).toEqual(taste.audioProfile)
  })
})
