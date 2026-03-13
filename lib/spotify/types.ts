// Spotify API response types

export interface SpotifyUserProfile {
  id: string
  display_name: string | null
  images: Array<{ url: string; height: number | null; width: number | null }>
  country?: string
  product?: string
}

export interface SpotifyArtist {
  id: string
  name: string
  genres: string[]
  popularity: number
  images: Array<{ url: string; height: number | null; width: number | null }>
}

export interface SpotifyTrack {
  id: string
  name: string
  artists: Array<{ id: string; name: string }>
  preview_url: string | null
  album: {
    id: string
    name: string
    images: Array<{ url: string; height: number | null; width: number | null }>
  }
}

export interface SpotifyPaginatedResponse<T> {
  items: T[]
  total: number
  limit: number
  offset: number
  next: string | null
  previous: string | null
}

// App domain types

export interface UserProfile {
  id: string
  displayName: string
  imageUrl: string | null
  accessToken: string
  tokenExpiresAt: number
}

export interface Artist {
  id: string
  name: string
  genres: string[]
  popularity: number
  imageUrl: string | null
}

export interface Track {
  id: string
  name: string
  artistNames: string[]
  previewUrl: string | null
  albumImageUrl: string | null
}

export interface GenreScore {
  genre: string
  score: number
}

export interface AudioProfile {
  popularity: number
  diversity: number
  mainstream: number
  freshness: number
}

export interface MusicTaste {
  userId: string
  analyzedAt: number
  topArtists: Artist[]
  topTracks: Track[]
  topGenres: GenreScore[]
  audioProfile: AudioProfile
}

export interface PublicTasteSnapshot {
  displayName: string
  imageUrl: string | null
  topGenres: GenreScore[]
  topArtists: Artist[]
  audioProfile: AudioProfile
}

export interface MatchResult {
  userA: PublicTasteSnapshot
  userB: PublicTasteSnapshot
  score: number
  breakdown: {
    genres: number
    artists: number
    audioProfile: number
  }
  commonArtists: string[]
  commonGenres: string[]
  generatedAt: number
}

export type TimeRange = 'short_term' | 'medium_term' | 'long_term'
