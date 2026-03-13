// 預建的 MusicTaste 資料，三組不同風格的假使用者
// 搖滾迷、電子樂迷、流行樂迷，供開發與測試直接 import 使用

import type {
  MusicTaste,
  Artist,
  Track,
  GenreScore,
  AudioProfile,
} from '@/lib/spotify/types'

// ============================
// 搖滾迷 — Alex
// 偏好：alternative rock, indie rock, garage rock
// ============================

const rockArtists: Artist[] = [
  {
    id: 'artist_001',
    name: 'Radiohead',
    genres: ['alternative rock', 'art rock', 'experimental rock'],
    popularity: 82,
    imageUrl: 'https://placeholderimg.com/300x300/radiohead',
  },
  {
    id: 'artist_006',
    name: 'Arctic Monkeys',
    genres: ['indie rock', 'garage rock', 'alternative rock'],
    popularity: 88,
    imageUrl: 'https://placeholderimg.com/300x300/arctic-monkeys',
  },
  {
    id: 'artist_009',
    name: 'The Strokes',
    genres: ['indie rock', 'garage rock revival', 'alternative rock'],
    popularity: 80,
    imageUrl: 'https://placeholderimg.com/300x300/the-strokes',
  },
  {
    id: 'artist_004',
    name: 'Tame Impala',
    genres: ['psychedelic rock', 'indie rock', 'neo-psychedelia'],
    popularity: 78,
    imageUrl: 'https://placeholderimg.com/300x300/tame-impala',
  },
  {
    id: 'artist_r05',
    name: 'Nirvana',
    genres: ['grunge', 'alternative rock', 'punk rock'],
    popularity: 84,
    imageUrl: 'https://placeholderimg.com/300x300/nirvana',
  },
  {
    id: 'artist_r06',
    name: 'Muse',
    genres: ['alternative rock', 'progressive rock', 'electronic rock'],
    popularity: 79,
    imageUrl: 'https://placeholderimg.com/300x300/muse',
  },
  {
    id: 'artist_r07',
    name: 'The Black Keys',
    genres: ['blues rock', 'indie rock', 'garage rock'],
    popularity: 74,
    imageUrl: 'https://placeholderimg.com/300x300/black-keys',
  },
  {
    id: 'artist_r08',
    name: 'Queens of the Stone Age',
    genres: ['alternative rock', 'stoner rock', 'desert rock'],
    popularity: 72,
    imageUrl: 'https://placeholderimg.com/300x300/qotsa',
  },
  {
    id: 'artist_r09',
    name: 'Interpol',
    genres: ['post-punk revival', 'indie rock', 'alternative rock'],
    popularity: 68,
    imageUrl: 'https://placeholderimg.com/300x300/interpol',
  },
  {
    id: 'artist_r10',
    name: 'Foo Fighters',
    genres: ['alternative rock', 'post-grunge', 'hard rock'],
    popularity: 83,
    imageUrl: 'https://placeholderimg.com/300x300/foo-fighters',
  },
]

const rockTracks: Track[] = [
  {
    id: 'track_001',
    name: 'Karma Police',
    artistNames: ['Radiohead'],
    previewUrl: 'https://example.com/preview/karma-police.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_006',
    name: 'Do I Wanna Know?',
    artistNames: ['Arctic Monkeys'],
    previewUrl: 'https://example.com/preview/do-i-wanna-know.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_009',
    name: 'Last Nite',
    artistNames: ['The Strokes'],
    previewUrl: 'https://example.com/preview/last-nite.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_004',
    name: 'The Less I Know the Better',
    artistNames: ['Tame Impala'],
    previewUrl: 'https://example.com/preview/the-less-i-know.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_r05',
    name: 'Smells Like Teen Spirit',
    artistNames: ['Nirvana'],
    previewUrl: 'https://example.com/preview/teen-spirit.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_r06',
    name: 'Uprising',
    artistNames: ['Muse'],
    previewUrl: 'https://example.com/preview/uprising.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_r07',
    name: 'Lonely Boy',
    artistNames: ['The Black Keys'],
    previewUrl: 'https://example.com/preview/lonely-boy.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_r08',
    name: 'No One Knows',
    artistNames: ['Queens of the Stone Age'],
    previewUrl: 'https://example.com/preview/no-one-knows.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_r09',
    name: 'Evil',
    artistNames: ['Interpol'],
    previewUrl: 'https://example.com/preview/evil.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_r10',
    name: 'Everlong',
    artistNames: ['Foo Fighters'],
    previewUrl: 'https://example.com/preview/everlong.mp3',
    albumImageUrl: null,
  },
]

const rockGenres: GenreScore[] = [
  { genre: 'alternative rock', score: 28 },
  { genre: 'indie rock', score: 22 },
  { genre: 'garage rock', score: 12 },
  { genre: 'psychedelic rock', score: 8 },
  { genre: 'art rock', score: 7 },
  { genre: 'post-punk revival', score: 6 },
  { genre: 'grunge', score: 5 },
  { genre: 'blues rock', score: 5 },
  { genre: 'progressive rock', score: 4 },
  { genre: 'hard rock', score: 3 },
]

const rockAudioProfile: AudioProfile = {
  popularity: 0.78,
  diversity: 0.65,
  mainstream: 0.84,
  freshness: 0.55,
}

export const MOCK_TASTE_ROCK: MusicTaste = {
  userId: 'rock_user_alex',
  analyzedAt: 1741776000000, // 2025-03-12T08:00:00Z
  topArtists: rockArtists,
  topTracks: rockTracks,
  topGenres: rockGenres,
  audioProfile: rockAudioProfile,
}

// ============================
// 電子樂迷 — Maya
// 偏好：electronic, idm, house, techno
// ============================

const electroArtists: Artist[] = [
  {
    id: 'artist_002',
    name: 'Daft Punk',
    genres: ['electronic', 'french house', 'synthpop'],
    popularity: 85,
    imageUrl: 'https://placeholderimg.com/300x300/daft-punk',
  },
  {
    id: 'artist_005',
    name: 'Aphex Twin',
    genres: ['electronic', 'idm', 'ambient'],
    popularity: 65,
    imageUrl: 'https://placeholderimg.com/300x300/aphex-twin',
  },
  {
    id: 'artist_008',
    name: 'Kraftwerk',
    genres: ['electronic', 'krautrock', 'synthpop'],
    popularity: 58,
    imageUrl: 'https://placeholderimg.com/300x300/kraftwerk',
  },
  {
    id: 'artist_e04',
    name: 'Boards of Canada',
    genres: ['electronic', 'idm', 'ambient'],
    popularity: 55,
    imageUrl: 'https://placeholderimg.com/300x300/boc',
  },
  {
    id: 'artist_e05',
    name: 'Four Tet',
    genres: ['electronic', 'folktronica', 'microhouse'],
    popularity: 62,
    imageUrl: 'https://placeholderimg.com/300x300/four-tet',
  },
  {
    id: 'artist_e06',
    name: 'Caribou',
    genres: ['electronic', 'psychedelic', 'indie electronic'],
    popularity: 60,
    imageUrl: 'https://placeholderimg.com/300x300/caribou',
  },
  {
    id: 'artist_e07',
    name: 'Jon Hopkins',
    genres: ['electronic', 'ambient', 'techno'],
    popularity: 58,
    imageUrl: 'https://placeholderimg.com/300x300/jon-hopkins',
  },
  {
    id: 'artist_e08',
    name: 'Floating Points',
    genres: ['electronic', 'jazz fusion', 'ambient'],
    popularity: 52,
    imageUrl: 'https://placeholderimg.com/300x300/floating-points',
  },
  {
    id: 'artist_e09',
    name: 'Moderat',
    genres: ['electronic', 'idm', 'techno'],
    popularity: 56,
    imageUrl: 'https://placeholderimg.com/300x300/moderat',
  },
  {
    id: 'artist_e10',
    name: 'BICEP',
    genres: ['electronic', 'house', 'techno'],
    popularity: 64,
    imageUrl: 'https://placeholderimg.com/300x300/bicep',
  },
]

const electroTracks: Track[] = [
  {
    id: 'track_002',
    name: 'Around the World',
    artistNames: ['Daft Punk'],
    previewUrl: 'https://example.com/preview/around-the-world.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_005',
    name: 'Windowlicker',
    artistNames: ['Aphex Twin'],
    previewUrl: null,
    albumImageUrl: null,
  },
  {
    id: 'track_008',
    name: 'The Robots',
    artistNames: ['Kraftwerk'],
    previewUrl: null,
    albumImageUrl: null,
  },
  {
    id: 'track_e04',
    name: 'Roygbiv',
    artistNames: ['Boards of Canada'],
    previewUrl: 'https://example.com/preview/roygbiv.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_e05',
    name: 'Baby',
    artistNames: ['Four Tet'],
    previewUrl: 'https://example.com/preview/baby.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_e06',
    name: "Can't Do Without You",
    artistNames: ['Caribou'],
    previewUrl: 'https://example.com/preview/cant-do-without.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_e07',
    name: 'Open Eye Signal',
    artistNames: ['Jon Hopkins'],
    previewUrl: 'https://example.com/preview/open-eye-signal.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_e08',
    name: 'Nuits Sonores',
    artistNames: ['Floating Points'],
    previewUrl: 'https://example.com/preview/nuits-sonores.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_e09',
    name: 'Bad Kingdom',
    artistNames: ['Moderat'],
    previewUrl: 'https://example.com/preview/bad-kingdom.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_e10',
    name: 'Glue',
    artistNames: ['BICEP'],
    previewUrl: 'https://example.com/preview/glue.mp3',
    albumImageUrl: null,
  },
]

const electroGenres: GenreScore[] = [
  { genre: 'electronic', score: 32 },
  { genre: 'idm', score: 15 },
  { genre: 'ambient', score: 12 },
  { genre: 'techno', score: 10 },
  { genre: 'house', score: 8 },
  { genre: 'synthpop', score: 7 },
  { genre: 'french house', score: 5 },
  { genre: 'krautrock', score: 4 },
  { genre: 'folktronica', score: 4 },
  { genre: 'microhouse', score: 3 },
]

const electroAudioProfile: AudioProfile = {
  popularity: 0.6,
  diversity: 0.72,
  mainstream: 0.52,
  freshness: 0.68,
}

export const MOCK_TASTE_ELECTRO: MusicTaste = {
  userId: 'electro_user_maya',
  analyzedAt: 1741776000000,
  topArtists: electroArtists,
  topTracks: electroTracks,
  topGenres: electroGenres,
  audioProfile: electroAudioProfile,
}

// ============================
// 流行樂迷 — Jamie
// 偏好：pop, dance pop, electropop
// ============================

const popArtists: Artist[] = [
  {
    id: 'artist_003',
    name: 'Taylor Swift',
    genres: ['pop', 'country pop', 'dance pop'],
    popularity: 98,
    imageUrl: 'https://placeholderimg.com/300x300/taylor-swift',
  },
  {
    id: 'artist_007',
    name: 'Billie Eilish',
    genres: ['pop', 'electropop', 'art pop'],
    popularity: 92,
    imageUrl: 'https://placeholderimg.com/300x300/billie-eilish',
  },
  {
    id: 'artist_010',
    name: 'Charli XCX',
    genres: ['pop', 'hyperpop', 'electropop'],
    popularity: 86,
    imageUrl: 'https://placeholderimg.com/300x300/charli-xcx',
  },
  {
    id: 'artist_p04',
    name: 'Dua Lipa',
    genres: ['pop', 'dance pop', 'uk pop'],
    popularity: 94,
    imageUrl: 'https://placeholderimg.com/300x300/dua-lipa',
  },
  {
    id: 'artist_p05',
    name: 'Olivia Rodrigo',
    genres: ['pop', 'pop rock', 'teen pop'],
    popularity: 90,
    imageUrl: 'https://placeholderimg.com/300x300/olivia-rodrigo',
  },
  {
    id: 'artist_p06',
    name: 'Harry Styles',
    genres: ['pop', 'pop rock', 'british pop'],
    popularity: 91,
    imageUrl: 'https://placeholderimg.com/300x300/harry-styles',
  },
  {
    id: 'artist_p07',
    name: 'Doja Cat',
    genres: ['pop', 'hip hop', 'r&b'],
    popularity: 89,
    imageUrl: 'https://placeholderimg.com/300x300/doja-cat',
  },
  {
    id: 'artist_p08',
    name: 'SZA',
    genres: ['r&b', 'neo soul', 'pop'],
    popularity: 88,
    imageUrl: 'https://placeholderimg.com/300x300/sza',
  },
  {
    id: 'artist_p09',
    name: 'Sabrina Carpenter',
    genres: ['pop', 'dance pop', 'teen pop'],
    popularity: 87,
    imageUrl: 'https://placeholderimg.com/300x300/sabrina-carpenter',
  },
  {
    id: 'artist_p10',
    name: 'Chappell Roan',
    genres: ['pop', 'indie pop', 'dance pop'],
    popularity: 85,
    imageUrl: 'https://placeholderimg.com/300x300/chappell-roan',
  },
]

const popTracks: Track[] = [
  {
    id: 'track_003',
    name: 'Anti-Hero',
    artistNames: ['Taylor Swift'],
    previewUrl: 'https://example.com/preview/anti-hero.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_007',
    name: 'bad guy',
    artistNames: ['Billie Eilish'],
    previewUrl: 'https://example.com/preview/bad-guy.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_010',
    name: '360',
    artistNames: ['Charli XCX'],
    previewUrl: 'https://example.com/preview/360.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_p04',
    name: 'Levitating',
    artistNames: ['Dua Lipa'],
    previewUrl: 'https://example.com/preview/levitating.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_p05',
    name: 'drivers license',
    artistNames: ['Olivia Rodrigo'],
    previewUrl: 'https://example.com/preview/drivers-license.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_p06',
    name: 'As It Was',
    artistNames: ['Harry Styles'],
    previewUrl: 'https://example.com/preview/as-it-was.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_p07',
    name: 'Say So',
    artistNames: ['Doja Cat'],
    previewUrl: 'https://example.com/preview/say-so.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_p08',
    name: 'Kill Bill',
    artistNames: ['SZA'],
    previewUrl: 'https://example.com/preview/kill-bill.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_p09',
    name: 'Espresso',
    artistNames: ['Sabrina Carpenter'],
    previewUrl: 'https://example.com/preview/espresso.mp3',
    albumImageUrl: null,
  },
  {
    id: 'track_p10',
    name: 'Good Luck, Babe!',
    artistNames: ['Chappell Roan'],
    previewUrl: 'https://example.com/preview/good-luck-babe.mp3',
    albumImageUrl: null,
  },
]

const popGenres: GenreScore[] = [
  { genre: 'pop', score: 30 },
  { genre: 'dance pop', score: 18 },
  { genre: 'electropop', score: 10 },
  { genre: 'pop rock', score: 8 },
  { genre: 'teen pop', score: 7 },
  { genre: 'art pop', score: 6 },
  { genre: 'r&b', score: 6 },
  { genre: 'hyperpop', score: 5 },
  { genre: 'indie pop', score: 5 },
  { genre: 'neo soul', score: 5 },
]

const popAudioProfile: AudioProfile = {
  popularity: 0.9,
  diversity: 0.45,
  mainstream: 0.92,
  freshness: 0.38,
}

export const MOCK_TASTE_POP: MusicTaste = {
  userId: 'pop_user_jamie',
  analyzedAt: 1741776000000,
  topArtists: popArtists,
  topTracks: popTracks,
  topGenres: popGenres,
  audioProfile: popAudioProfile,
}

// 匯出所有 mock taste 陣列，方便遍歷
export const ALL_MOCK_TASTES: MusicTaste[] = [
  MOCK_TASTE_ROCK,
  MOCK_TASTE_ELECTRO,
  MOCK_TASTE_POP,
]

// 對應的使用者顯示資訊
export const MOCK_USER_INFO = {
  rock: {
    displayName: 'Alex',
    imageUrl: 'https://placeholderimg.com/150x150/alex',
  },
  electro: {
    displayName: 'Maya',
    imageUrl: 'https://placeholderimg.com/150x150/maya',
  },
  pop: {
    displayName: 'Jamie',
    imageUrl: 'https://placeholderimg.com/150x150/jamie',
  },
} as const
