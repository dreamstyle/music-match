import type {
  SpotifyUserProfile,
  SpotifyArtist,
  SpotifyTrack,
  SpotifyPaginatedResponse,
  TimeRange,
} from './types'

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1'

async function spotifyFetch<T>(
  endpoint: string,
  accessToken: string
): Promise<T> {
  const response = await fetch(`${SPOTIFY_API_BASE}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('登入已過期，請重新登入 Spotify')
    }
    if (response.status === 403) {
      throw new Error('Spotify 權限不足，請重新授權')
    }
    if (response.status === 429) {
      throw new Error('請求過於頻繁，請稍後再試')
    }
    throw new Error(
      `Spotify API error (${response.status}): ${await response.text()}`
    )
  }

  return response.json() as Promise<T>
}

export async function fetchUserProfile(
  accessToken: string
): Promise<SpotifyUserProfile> {
  return spotifyFetch<SpotifyUserProfile>('/me', accessToken)
}

export async function fetchTopArtists(
  accessToken: string,
  timeRange: TimeRange = 'medium_term',
  limit = 20
): Promise<SpotifyArtist[]> {
  const data = await spotifyFetch<SpotifyPaginatedResponse<SpotifyArtist>>(
    `/me/top/artists?time_range=${timeRange}&limit=${limit}`,
    accessToken
  )
  return data.items ?? []
}

export async function fetchTopTracks(
  accessToken: string,
  timeRange: TimeRange = 'medium_term',
  limit = 20
): Promise<SpotifyTrack[]> {
  const data = await spotifyFetch<SpotifyPaginatedResponse<SpotifyTrack>>(
    `/me/top/tracks?time_range=${timeRange}&limit=${limit}`,
    accessToken
  )
  return data.items ?? []
}
