import { z } from 'zod/v4'
import type { MusicTaste } from '@/lib/spotify/types'

const ArtistSchema = z.object({
  id: z.string(),
  name: z.string(),
  genres: z.array(z.string()),
  popularity: z.number(),
  imageUrl: z.string().nullable(),
})

const TrackSchema = z.object({
  id: z.string(),
  name: z.string(),
  artistNames: z.array(z.string()),
  previewUrl: z.string().nullable(),
  albumImageUrl: z.string().nullable().optional().default(null),
})

const GenreScoreSchema = z.object({
  genre: z.string(),
  score: z.number(),
})

const AudioProfileSchema = z.object({
  popularity: z.number(),
  diversity: z.number(),
  mainstream: z.number(),
  freshness: z.number(),
})

const MusicTasteSchema = z.object({
  userId: z.string(),
  analyzedAt: z.number(),
  topArtists: z.array(ArtistSchema),
  topTracks: z.array(TrackSchema),
  topGenres: z.array(GenreScoreSchema),
  audioProfile: AudioProfileSchema,
})

export function encodeTasteForShare(taste: MusicTaste): string {
  const json = JSON.stringify(taste)
  if (typeof window !== 'undefined') {
    return btoa(unescape(encodeURIComponent(json)))
  }
  return Buffer.from(json, 'utf-8').toString('base64')
}

export function decodeTasteFromShare(encoded: string): MusicTaste | null {
  try {
    let json: string
    if (typeof window !== 'undefined') {
      json = decodeURIComponent(escape(atob(encoded)))
    } else {
      json = Buffer.from(encoded, 'base64').toString('utf-8')
    }
    const data = JSON.parse(json)
    const result = MusicTasteSchema.safeParse(data)
    return result.success ? result.data : null
  } catch {
    return null
  }
}

export function buildShareUrl(taste: MusicTaste): string {
  const encoded = encodeTasteForShare(taste)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  return `${baseUrl}/match?data=${encoded}`
}
