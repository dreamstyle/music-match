import type {
  SpotifyArtist,
  SpotifyTrack,
  Artist,
  Track,
  GenreScore,
  AudioProfile,
  MusicTaste,
} from '@/lib/spotify/types'

export function mapArtist(artist: SpotifyArtist): Artist {
  return {
    id: artist.id,
    name: artist.name ?? 'Unknown Artist',
    genres: artist.genres ?? [],
    popularity: artist.popularity ?? 0,
    imageUrl: artist.images?.[0]?.url ?? null,
  }
}

export function mapTrack(track: SpotifyTrack): Track {
  const images = track.album?.images ?? []
  return {
    id: track.id,
    name: track.name ?? 'Unknown Track',
    artistNames: (track.artists ?? []).map((a) => a.name),
    previewUrl: track.preview_url ?? null,
    albumImageUrl: images[1]?.url ?? images[0]?.url ?? null,
  }
}

export function aggregateGenres(artists: Artist[]): GenreScore[] {
  const genreCount = new Map<string, number>()

  for (const artist of artists) {
    for (const genre of artist.genres ?? []) {
      genreCount.set(genre, (genreCount.get(genre) ?? 0) + 1)
    }
  }

  const total = [...genreCount.values()].reduce((a, b) => a + b, 0)
  if (total === 0) return []

  return [...genreCount.entries()]
    .map(([genre, count]) => ({
      genre,
      score: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.score - a.score)
}

export function computeAudioProfile(
  artists: Artist[],
  tracks: Track[]
): AudioProfile {
  const hasPopularity = artists.some((a) => a.popularity > 0)
  const hasGenres = artists.some((a) => a.genres?.length > 0)

  // popularity: 有 popularity 資料時用實際值，否則根據排名推估
  const avgPopularity = hasPopularity
    ? artists.reduce((sum, a) => sum + a.popularity, 0) / artists.length / 100
    : Math.min(artists.length / 20, 1) * 0.7

  // diversity: 有 genres 時用 genre 數量，否則用 unique artist 數量推估
  const uniqueGenres = new Set(artists.flatMap((a) => a.genres ?? []))
  const diversity = hasGenres
    ? Math.min(uniqueGenres.size / 20, 1)
    : Math.min(artists.length / 15, 1) * 0.6

  // mainstream: 有 popularity 時用 top5 平均，否則用 track 重複藝人率推估
  let mainstream: number
  if (hasPopularity) {
    const sortedByPop = [...artists].sort((a, b) => b.popularity - a.popularity)
    const top5 = sortedByPop.slice(0, 5)
    mainstream =
      top5.reduce((sum, a) => sum + a.popularity, 0) / top5.length / 100
  } else {
    // 多首 track 來自同一藝人 = 更主流傾向
    const trackArtists = tracks.flatMap((t) => t.artistNames)
    const uniqueTrackArtists = new Set(trackArtists)
    mainstream =
      trackArtists.length === 0
        ? 0.5
        : 1 - uniqueTrackArtists.size / trackArtists.length
  }

  // freshness: 聽歌的多元程度
  const uniqueArtistNames = new Set(tracks.flatMap((t) => t.artistNames))
  const artistRatio =
    tracks.length === 0
      ? 0.5
      : Math.min(uniqueArtistNames.size / tracks.length, 1)
  const freshness = hasGenres
    ? (artistRatio + diversity) / 2
    : artistRatio * 0.8

  return {
    popularity: avgPopularity,
    diversity,
    mainstream,
    freshness,
  }
}

export function buildMusicTaste(
  userId: string,
  spotifyArtists: SpotifyArtist[],
  spotifyTracks: SpotifyTrack[]
): MusicTaste {
  const topArtists = spotifyArtists.map(mapArtist)
  const topTracks = spotifyTracks.map(mapTrack)
  const topGenres = aggregateGenres(topArtists)
  const audioProfile = computeAudioProfile(topArtists, topTracks)

  return {
    userId,
    analyzedAt: Date.now(),
    topArtists,
    topTracks,
    topGenres,
    audioProfile,
  }
}

export function getTastePersona(
  profile: AudioProfile,
  genreCount: number
): string {
  if (profile.diversity > 0.7 && profile.popularity < 0.5)
    return 'Eclectic Explorer'
  if (profile.mainstream > 0.8 && profile.diversity < 0.3)
    return 'Mainstream Maven'
  if (profile.popularity > 0.7 && profile.diversity < 0.4) return 'Chart Chaser'
  if (profile.freshness > 0.7 && profile.diversity > 0.6) return 'Trailblazer'
  if (profile.diversity > 0.6 && profile.mainstream < 0.4)
    return 'Underground Scout'
  if (profile.freshness > 0.6) return 'Curious Ear'
  if (profile.diversity > 0.5) return 'Genre Hopper'
  if (genreCount < 5) return 'Deep Diver'
  if (profile.mainstream > 0.6) return 'Pop Connoisseur'
  return 'Music Enthusiast'
}
