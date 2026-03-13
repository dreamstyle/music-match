// 模擬 Spotify API 回應，供開發與測試使用

import type {
  SpotifyUserProfile,
  SpotifyArtist,
  SpotifyTrack,
  SpotifyPaginatedResponse,
} from '@/lib/spotify/types'

// --- User Profile ---

export const MOCK_SPOTIFY_USER_PROFILE: SpotifyUserProfile = {
  id: 'mock_user_001',
  display_name: 'Mock User',
  images: [
    {
      url: 'https://placeholderimg.com/150x150/mock-avatar',
      height: 150,
      width: 150,
    },
  ],
  country: 'TW',
  product: 'premium',
}

// --- Top Artists ---

export const MOCK_SPOTIFY_ARTISTS: SpotifyArtist[] = [
  {
    id: 'artist_001',
    name: 'Radiohead',
    genres: ['alternative rock', 'art rock', 'experimental rock'],
    popularity: 82,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/radiohead',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_002',
    name: 'Daft Punk',
    genres: ['electronic', 'french house', 'synthpop'],
    popularity: 85,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/daft-punk',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_003',
    name: 'Taylor Swift',
    genres: ['pop', 'country pop', 'dance pop'],
    popularity: 98,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/taylor-swift',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_004',
    name: 'Tame Impala',
    genres: ['psychedelic rock', 'indie rock', 'neo-psychedelia'],
    popularity: 78,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/tame-impala',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_005',
    name: 'Aphex Twin',
    genres: ['electronic', 'idm', 'ambient'],
    popularity: 65,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/aphex-twin',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_006',
    name: 'Arctic Monkeys',
    genres: ['indie rock', 'garage rock', 'alternative rock'],
    popularity: 88,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/arctic-monkeys',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_007',
    name: 'Billie Eilish',
    genres: ['pop', 'electropop', 'art pop'],
    popularity: 92,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/billie-eilish',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_008',
    name: 'Kraftwerk',
    genres: ['electronic', 'krautrock', 'synthpop'],
    popularity: 58,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/kraftwerk',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_009',
    name: 'The Strokes',
    genres: ['indie rock', 'garage rock revival', 'alternative rock'],
    popularity: 80,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/the-strokes',
        height: 300,
        width: 300,
      },
    ],
  },
  {
    id: 'artist_010',
    name: 'Charli XCX',
    genres: ['pop', 'hyperpop', 'electropop'],
    popularity: 86,
    images: [
      {
        url: 'https://placeholderimg.com/300x300/charli-xcx',
        height: 300,
        width: 300,
      },
    ],
  },
]

export const MOCK_SPOTIFY_TOP_ARTISTS_RESPONSE: SpotifyPaginatedResponse<SpotifyArtist> =
  {
    items: MOCK_SPOTIFY_ARTISTS,
    total: 10,
    limit: 20,
    offset: 0,
    next: null,
    previous: null,
  }

// --- Top Tracks ---

export const MOCK_SPOTIFY_TRACKS: SpotifyTrack[] = [
  {
    id: 'track_001',
    name: 'Karma Police',
    artists: [{ id: 'artist_001', name: 'Radiohead' }],
    preview_url: 'https://example.com/preview/karma-police.mp3',
    album: {
      id: 'album_001',
      name: 'OK Computer',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/ok-computer',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_002',
    name: 'Around the World',
    artists: [{ id: 'artist_002', name: 'Daft Punk' }],
    preview_url: 'https://example.com/preview/around-the-world.mp3',
    album: {
      id: 'album_002',
      name: 'Homework',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/homework',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_003',
    name: 'Anti-Hero',
    artists: [{ id: 'artist_003', name: 'Taylor Swift' }],
    preview_url: 'https://example.com/preview/anti-hero.mp3',
    album: {
      id: 'album_003',
      name: 'Midnights',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/midnights',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_004',
    name: 'The Less I Know the Better',
    artists: [{ id: 'artist_004', name: 'Tame Impala' }],
    preview_url: 'https://example.com/preview/the-less-i-know.mp3',
    album: {
      id: 'album_004',
      name: 'Currents',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/currents',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_005',
    name: 'Windowlicker',
    artists: [{ id: 'artist_005', name: 'Aphex Twin' }],
    preview_url: null,
    album: {
      id: 'album_005',
      name: 'Windowlicker EP',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/windowlicker',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_006',
    name: 'Do I Wanna Know?',
    artists: [{ id: 'artist_006', name: 'Arctic Monkeys' }],
    preview_url: 'https://example.com/preview/do-i-wanna-know.mp3',
    album: {
      id: 'album_006',
      name: 'AM',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/am',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_007',
    name: 'bad guy',
    artists: [{ id: 'artist_007', name: 'Billie Eilish' }],
    preview_url: 'https://example.com/preview/bad-guy.mp3',
    album: {
      id: 'album_007',
      name: 'WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/wwafawdwg',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_008',
    name: 'The Robots',
    artists: [{ id: 'artist_008', name: 'Kraftwerk' }],
    preview_url: null,
    album: {
      id: 'album_008',
      name: 'The Man-Machine',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/man-machine',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_009',
    name: 'Last Nite',
    artists: [{ id: 'artist_009', name: 'The Strokes' }],
    preview_url: 'https://example.com/preview/last-nite.mp3',
    album: {
      id: 'album_009',
      name: 'Is This It',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/is-this-it',
          height: 300,
          width: 300,
        },
      ],
    },
  },
  {
    id: 'track_010',
    name: '360',
    artists: [{ id: 'artist_010', name: 'Charli XCX' }],
    preview_url: 'https://example.com/preview/360.mp3',
    album: {
      id: 'album_010',
      name: 'BRAT',
      images: [
        {
          url: 'https://placeholderimg.com/300x300/brat',
          height: 300,
          width: 300,
        },
      ],
    },
  },
]

export const MOCK_SPOTIFY_TOP_TRACKS_RESPONSE: SpotifyPaginatedResponse<SpotifyTrack> =
  {
    items: MOCK_SPOTIFY_TRACKS,
    total: 10,
    limit: 20,
    offset: 0,
    next: null,
    previous: null,
  }
