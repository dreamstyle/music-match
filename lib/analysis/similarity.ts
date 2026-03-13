import type {
  Artist,
  GenreScore,
  AudioProfile,
  MusicTaste,
  MatchResult,
  PublicTasteSnapshot,
} from '@/lib/spotify/types'

export function calcGenresScore(a: GenreScore[], b: GenreScore[]): number {
  const genresA = new Set(a.map((g) => g.genre))
  const genresB = new Set(b.map((g) => g.genre))
  const intersection = [...genresA].filter((g) => genresB.has(g))
  const union = new Set([...genresA, ...genresB])
  if (union.size === 0) return 0
  return (intersection.length / union.size) * 100
}

export function calcArtistsScore(a: Artist[], b: Artist[]): number {
  const idsA = new Set(a.map((x) => x.id))
  const idsB = new Set(b.map((x) => x.id))
  const common = [...idsA].filter((id) => idsB.has(id))
  const union = new Set([...idsA, ...idsB])
  if (union.size === 0) return 0
  return (common.length / union.size) * 100
}

export function calcAudioScore(a: AudioProfile, b: AudioProfile): number {
  const keys: (keyof AudioProfile)[] = [
    'popularity',
    'diversity',
    'mainstream',
    'freshness',
  ]
  const avgDiff =
    keys.reduce((sum, k) => sum + Math.abs((a[k] ?? 0.5) - (b[k] ?? 0.5)), 0) /
    keys.length
  return (1 - avgDiff) * 100
}

export function getCommonArtists(a: Artist[], b: Artist[]): string[] {
  const idsB = new Set(b.map((x) => x.id))
  return a.filter((x) => idsB.has(x.id)).map((x) => x.name)
}

export function getCommonGenres(a: GenreScore[], b: GenreScore[]): string[] {
  const genresB = new Set(b.map((g) => g.genre))
  return a.filter((g) => genresB.has(g.genre)).map((g) => g.genre)
}

function buildSnapshot(
  taste: MusicTaste,
  displayName: string,
  imageUrl: string | null
): PublicTasteSnapshot {
  return {
    displayName,
    imageUrl,
    topGenres: taste.topGenres,
    topArtists: taste.topArtists,
    audioProfile: taste.audioProfile,
  }
}

export function computeMatch(
  tasteA: MusicTaste,
  tasteB: MusicTaste,
  nameA: string,
  nameB: string,
  imageA: string | null,
  imageB: string | null
): MatchResult {
  const genres = calcGenresScore(tasteA.topGenres, tasteB.topGenres)
  const artists = calcArtistsScore(tasteA.topArtists, tasteB.topArtists)
  const audioProfile = calcAudioScore(tasteA.audioProfile, tasteB.audioProfile)
  const score = Math.round(genres * 0.45 + artists * 0.4 + audioProfile * 0.15)

  return {
    userA: buildSnapshot(tasteA, nameA, imageA),
    userB: buildSnapshot(tasteB, nameB, imageB),
    score,
    breakdown: {
      genres: Math.round(genres),
      artists: Math.round(artists),
      audioProfile: Math.round(audioProfile),
    },
    commonArtists: getCommonArtists(tasteA.topArtists, tasteB.topArtists),
    commonGenres: getCommonGenres(tasteA.topGenres, tasteB.topGenres),
    generatedAt: Date.now(),
  }
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return '你們根本是音樂靈魂伴侶！'
  if (score >= 70) return '品味超合拍，可以一起去音樂祭！'
  if (score >= 50) return '有交集但各有風格，互相推歌很適合！'
  if (score >= 30) return '品味南轅北轍，但這就是有趣的地方！'
  return '完全不同世界的人！來交換歌單吧！'
}
