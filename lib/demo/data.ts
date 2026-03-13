import type {
  UserProfile,
  MusicTaste,
  Artist,
  Track,
  GenreScore,
  AudioProfile,
} from '@/lib/spotify/types'

// ============================================================
// Demo A: 華語流行樂迷 — Mandopop Fan
// ============================================================

const mandopopArtists: Artist[] = [
  {
    id: 'demo_d01',
    name: '周杰倫',
    genres: ['mandopop', 'c-pop', 'taiwanese pop', 'r&b'],
    popularity: 88,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb02b3aa55ba238b2ceafb09da',
  },
  {
    id: 'demo_d02',
    name: '五月天',
    genres: ['mandopop', 'taiwanese rock', 'pop rock', 'c-rock'],
    popularity: 82,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb0c2b8e4e8172563052a19e50',
  },
  {
    id: 'demo_d03',
    name: '林俊傑',
    genres: ['mandopop', 'c-pop', 'dance pop', 'electropop'],
    popularity: 80,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb181b3f24c2a457e7fa3edb59',
  },
  {
    id: 'demo_d04',
    name: '蔡依林',
    genres: ['mandopop', 'c-pop', 'dance pop', 'electropop'],
    popularity: 79,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebc4b4416e53fb403c4612a822',
  },
  {
    id: 'demo_d05',
    name: '田馥甄',
    genres: ['mandopop', 'c-pop', 'indie pop', 'art pop'],
    popularity: 74,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb232bf5570b8772b76850f202',
  },
  {
    id: 'demo_d06',
    name: '陳奕迅',
    genres: ['cantopop', 'mandopop', 'c-pop', 'ballad'],
    popularity: 81,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb438e5730e9e86121f329d2dd',
  },
  {
    id: 'demo_d07',
    name: '李榮浩',
    genres: ['mandopop', 'c-pop', 'pop rock'],
    popularity: 76,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb3f4e09ab33764db5726e120f',
  },
  {
    id: 'demo_d08',
    name: '鄧紫棋',
    genres: ['mandopop', 'c-pop', 'dance pop', 'electropop'],
    popularity: 78,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb8b385b6aa7b47570adbeff7b',
  },
  {
    id: 'demo_d09',
    name: '韋禮安',
    genres: ['mandopop', 'taiwanese pop', 'indie pop', 'singer-songwriter'],
    popularity: 68,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb1ff47ab7c564f7d157f5c447',
  },
  {
    id: 'demo_d10',
    name: '告五人',
    genres: ['mandopop', 'taiwanese indie', 'indie pop', 'indie rock'],
    popularity: 72,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebbe93ca6eefb09fa5b13e58fb',
  },
  {
    id: 'demo_d11',
    name: '茄子蛋',
    genres: ['taiwanese rock', 'taiwanese pop', 'mandopop', 'blues rock'],
    popularity: 70,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebba2eed4f30e35db2d476d6cb',
  },
  {
    id: 'demo_d12',
    name: '盧廣仲',
    genres: ['mandopop', 'taiwanese pop', 'folk pop', 'singer-songwriter'],
    popularity: 71,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb98fa6078d8edd6830afc3b8b',
  },
]

const mandopopTracks: Track[] = [
  {
    id: 'demo_t_d01',
    name: '晴天',
    artistNames: ['周杰倫'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e027b2dd792101b91625f3f1b97',
  },
  {
    id: 'demo_t_d02',
    name: '倔強',
    artistNames: ['五月天'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0265b9d73faa9f7aa408d9dfb1',
  },
  {
    id: 'demo_t_d03',
    name: '江南',
    artistNames: ['林俊傑'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02a2e445e78660babec73155f6',
  },
  {
    id: 'demo_t_d04',
    name: '說愛你',
    artistNames: ['蔡依林'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e025ce4911c7b7fd59746ba8796',
  },
  {
    id: 'demo_t_d05',
    name: '小幸運',
    artistNames: ['田馥甄'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02a3ce9a779e12c842f77ad60e',
  },
  {
    id: 'demo_t_d06',
    name: '十年',
    artistNames: ['陳奕迅'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02ef50c0b24b9d11f482eb7b11',
  },
  {
    id: 'demo_t_d07',
    name: '年少有為',
    artistNames: ['李榮浩'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e024ed5351deda71982d6f1ab4d',
  },
  {
    id: 'demo_t_d08',
    name: '光年之外',
    artistNames: ['鄧紫棋'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02f234c75e68b7b50c3d2b48d0',
  },
  {
    id: 'demo_t_d09',
    name: '女孩',
    artistNames: ['韋禮安'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0235aafc93f615c871cdcfdd21',
  },
  {
    id: 'demo_t_d10',
    name: '披星戴月的想你',
    artistNames: ['告五人'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e027a2aff746e4093fecd950130',
  },
  {
    id: 'demo_t_d11',
    name: '浪子回頭',
    artistNames: ['茄子蛋'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0271feed027741391dba78fde7',
  },
  {
    id: 'demo_t_d12',
    name: '魚仔',
    artistNames: ['盧廣仲'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02ebd7d3e4537ed9425406a61b',
  },
]

const mandopopGenres: GenreScore[] = [
  { genre: 'mandopop', score: 28 },
  { genre: 'c-pop', score: 18 },
  { genre: 'taiwanese pop', score: 10 },
  { genre: 'dance pop', score: 8 },
  { genre: 'electropop', score: 7 },
  { genre: 'pop rock', score: 6 },
  { genre: 'indie pop', score: 5 },
  { genre: 'taiwanese rock', score: 5 },
  { genre: 'cantopop', score: 4 },
  { genre: 'singer-songwriter', score: 4 },
  { genre: 'ballad', score: 3 },
  { genre: 'folk pop', score: 3 },
  { genre: 'art pop', score: 2 },
  { genre: 'taiwanese indie', score: 2 },
  { genre: 'blues rock', score: 2 },
]

const mandopopAudioProfile: AudioProfile = {
  popularity: 0.77,
  diversity: 0.55,
  mainstream: 0.82,
  freshness: 0.42,
}

// ============================================================
// Demo B: K-Pop 狂粉 — K-Pop Stan
// ============================================================

const kpopArtists: Artist[] = [
  {
    id: 'demo_e01',
    name: 'BTS',
    genres: ['k-pop', 'k-pop boy group', 'pop', 'korean pop'],
    popularity: 92,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebd642648235ebf3460d2d1f6a',
  },
  {
    id: 'demo_e02',
    name: 'BLACKPINK',
    genres: ['k-pop', 'k-pop girl group', 'pop', 'dance pop'],
    popularity: 91,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb623538b7014238c54ceee056',
  },
  {
    id: 'demo_e03',
    name: 'Stray Kids',
    genres: ['k-pop', 'k-pop boy group', 'pop', 'edm'],
    popularity: 87,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebf9887d2c9288f0e50a3fd69f',
  },
  {
    id: 'demo_e04',
    name: 'aespa',
    genres: ['k-pop', 'k-pop girl group', 'electropop', 'dance pop'],
    popularity: 85,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb18d4cb767d2dfe5f4b28ba07',
  },
  {
    id: 'demo_e05',
    name: 'NewJeans',
    genres: ['k-pop', 'k-pop girl group', 'pop', 'r&b'],
    popularity: 89,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb8dae71b664393f38ba91f891',
  },
  {
    id: 'demo_e06',
    name: '(G)I-DLE',
    genres: ['k-pop', 'k-pop girl group', 'pop', 'hip hop'],
    popularity: 84,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb16051e1b5d6dd8a45b8633e4',
  },
  {
    id: 'demo_e07',
    name: 'IVE',
    genres: ['k-pop', 'k-pop girl group', 'dance pop', 'teen pop'],
    popularity: 86,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebe9134cc9371327f8238b1840',
  },
  {
    id: 'demo_e08',
    name: 'SEVENTEEN',
    genres: ['k-pop', 'k-pop boy group', 'pop', 'dance pop'],
    popularity: 88,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb8da3a229445fd3cd896cdd5c',
  },
  {
    id: 'demo_e09',
    name: 'LE SSERAFIM',
    genres: ['k-pop', 'k-pop girl group', 'pop', 'electropop'],
    popularity: 86,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb9095683b555d7c16fd3b633f',
  },
  {
    id: 'demo_e10',
    name: 'TWICE',
    genres: ['k-pop', 'k-pop girl group', 'dance pop', 'bubblegum pop'],
    popularity: 87,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb3d8820046fd455b38d644864',
  },
  {
    id: 'demo_e11',
    name: 'EXO',
    genres: ['k-pop', 'k-pop boy group', 'pop', 'r&b'],
    popularity: 83,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb447a60e587e104c24ed3c890',
  },
  {
    id: 'demo_e12',
    name: 'Red Velvet',
    genres: ['k-pop', 'k-pop girl group', 'pop', 'r&b', 'electropop'],
    popularity: 82,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb02a562ea6b1dc718394010ac',
  },
]

const kpopTracks: Track[] = [
  {
    id: 'demo_t_e01',
    name: 'Dynamite',
    artistNames: ['BTS'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e022f86d9710377e63bfbc82ba8',
  },
  {
    id: 'demo_t_e02',
    name: 'Pink Venom',
    artistNames: ['BLACKPINK'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02797b37e01334a0897825d8b1',
  },
  {
    id: 'demo_t_e03',
    name: 'MEGAVERSE',
    artistNames: ['Stray Kids'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e022bca95a658fdf653a35a3710',
  },
  {
    id: 'demo_t_e04',
    name: 'Supernova',
    artistNames: ['aespa'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02c60843bafc67821cff6df260',
  },
  {
    id: 'demo_t_e05',
    name: 'Super Shy',
    artistNames: ['NewJeans'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e023d98a0ae7c78a3a9babaf8af',
  },
  {
    id: 'demo_t_e06',
    name: 'Queencard',
    artistNames: ['(G)I-DLE'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0282dd2427e6d302711b1b9616',
  },
  {
    id: 'demo_t_e07',
    name: 'LOVE DIVE',
    artistNames: ['IVE'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e029016f58cc49e6473e1207093',
  },
  {
    id: 'demo_t_e08',
    name: 'Super',
    artistNames: ['SEVENTEEN'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0280e31ba0c05187e6310ef264',
  },
  {
    id: 'demo_t_e09',
    name: 'UNFORGIVEN',
    artistNames: ['LE SSERAFIM'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0208afa023781dc4841319f3fc',
  },
  {
    id: 'demo_t_e10',
    name: 'SET ME FREE',
    artistNames: ['TWICE'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0259f57a5ca507a3d3fed81ea6',
  },
  {
    id: 'demo_t_e11',
    name: 'Love Shot',
    artistNames: ['EXO'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02f7da7c0f322b7a1c95190d92',
  },
  {
    id: 'demo_t_e12',
    name: 'Psycho',
    artistNames: ['Red Velvet'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02df5022bdf1ac4bf52135c4be',
  },
]

const kpopGenres: GenreScore[] = [
  { genre: 'k-pop', score: 30 },
  { genre: 'k-pop girl group', score: 16 },
  { genre: 'k-pop boy group', score: 12 },
  { genre: 'pop', score: 10 },
  { genre: 'dance pop', score: 9 },
  { genre: 'electropop', score: 7 },
  { genre: 'r&b', score: 6 },
  { genre: 'hip hop', score: 3 },
  { genre: 'edm', score: 3 },
  { genre: 'teen pop', score: 3 },
  { genre: 'korean pop', score: 2 },
  { genre: 'bubblegum pop', score: 2 },
  { genre: 'pop rap', score: 2 },
]

const kpopAudioProfile: AudioProfile = {
  popularity: 0.87,
  diversity: 0.35,
  mainstream: 0.92,
  freshness: 0.32,
}

// ============================================================
// Demo C: 聽團仔 — Taiwanese Indie Kid
// ============================================================

const twIndieArtists: Artist[] = [
  {
    id: 'demo_f01',
    name: '落日飛車',
    genres: ['taiwanese indie', 'indie pop', 'dream pop', 'city pop'],
    popularity: 72,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb17dd503b5c1841cd238c9aa7',
  },
  {
    id: 'demo_f02',
    name: '傷心欲絕',
    genres: ['taiwanese indie', 'indie rock', 'post-punk', 'noise pop'],
    popularity: 55,
    imageUrl: null,
  },
  {
    id: 'demo_f03',
    name: '大象體操',
    genres: ['math rock', 'taiwanese indie', 'post-rock', 'instrumental'],
    popularity: 58,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebf56c650fa3699efba92d084e',
  },
  {
    id: 'demo_f04',
    name: '美秀集團',
    genres: ['taiwanese rock', 'garage rock', 'taiwanese indie', 'punk rock'],
    popularity: 52,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebfd24a4173ff53fdacfee2f0c',
  },
  {
    id: 'demo_f05',
    name: '草東沒有派對',
    genres: ['taiwanese indie', 'indie rock', 'post-punk', 'noise rock'],
    popularity: 65,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5ebdaf6cd35742303a658939bd0',
  },
  {
    id: 'demo_f06',
    name: 'Leo王',
    genres: [
      'taiwanese hip hop',
      'taiwanese indie',
      'alternative hip hop',
      'rap',
    ],
    popularity: 54,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb3a39d7dd105b648ab6bf16aa',
  },
  {
    id: 'demo_f07',
    name: '百合花',
    genres: [
      'taiwanese indie',
      'taiwanese folk',
      'experimental',
      'world music',
    ],
    popularity: 45,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb89e1d103aa5e2369510e6f66',
  },
  {
    id: 'demo_f08',
    name: '拍謝少年',
    genres: ['taiwanese rock', 'taiwanese indie', 'punk rock', '台語搖滾'],
    popularity: 50,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb2f1c8df70a76d4f6922e483e',
  },
  {
    id: 'demo_f09',
    name: '老王樂隊',
    genres: ['taiwanese indie', 'indie folk', 'folk rock', 'singer-songwriter'],
    popularity: 62,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb5626674ba9516f31f08e8a7e',
  },
  {
    id: 'demo_f10',
    name: '康士坦的變化球',
    genres: ['taiwanese indie', 'indie pop', 'synth pop', 'new wave'],
    popularity: 48,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb8b4f6ffe0e9e97e9e727fb04',
  },
  {
    id: 'demo_f11',
    name: '鹿洐法師',
    genres: ['taiwanese indie', 'experimental', 'noise rock', 'post-punk'],
    popularity: 38,
    imageUrl: null,
  },
  {
    id: 'demo_f12',
    name: '淺堤',
    genres: ['taiwanese indie', 'shoegaze', 'dream pop', 'indie rock'],
    popularity: 42,
    imageUrl:
      'https://i.scdn.co/image/ab6761610000e5eb4c28b5b874a02120a4f7a29c',
  },
]

const twIndieTracks: Track[] = [
  {
    id: 'demo_t_f01',
    name: 'My Jinji',
    artistNames: ['落日飛車'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e026df67d71632de75b392eb84d',
  },
  {
    id: 'demo_t_f02',
    name: '台北流浪指南',
    artistNames: ['傷心欲絕'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02c3ce38c5c866366073e3d8b5',
  },
  {
    id: 'demo_t_f03',
    name: '水底',
    artistNames: ['大象體操'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e027a27c97a8a11ca8509020c17',
  },
  {
    id: 'demo_t_f04',
    name: '電火王',
    artistNames: ['美秀集團'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e020f90f928187a5fa99f9a4608',
  },
  {
    id: 'demo_t_f05',
    name: '大風吹',
    artistNames: ['草東沒有派對'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e026bd87ad997c2b9e44f947348',
  },
  {
    id: 'demo_t_f06',
    name: '你怎麼都不回我電話',
    artistNames: ['Leo王'],
    previewUrl: null,
    albumImageUrl: null,
  },
  {
    id: 'demo_t_f07',
    name: '燒金蕉',
    artistNames: ['百合花'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02b7bf38af5f942687b19e3264',
  },
  {
    id: 'demo_t_f08',
    name: '暗流',
    artistNames: ['拍謝少年'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0235e5006b2feb63723bdb7118',
  },
  {
    id: 'demo_t_f09',
    name: '安九',
    artistNames: ['老王樂隊'],
    previewUrl: null,
    albumImageUrl:
      'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0265a8117cda9f96ef83d4566d',
  },
  {
    id: 'demo_t_f10',
    name: '逃',
    artistNames: ['康士坦的變化球'],
    previewUrl: null,
    albumImageUrl: null,
  },
  {
    id: 'demo_t_f11',
    name: '地獄',
    artistNames: ['鹿洐法師'],
    previewUrl: null,
    albumImageUrl: null,
  },
  {
    id: 'demo_t_f12',
    name: '都市病',
    artistNames: ['淺堤'],
    previewUrl: null,
    albumImageUrl: null,
  },
]

const twIndieGenres: GenreScore[] = [
  { genre: 'taiwanese indie', score: 26 },
  { genre: 'indie rock', score: 10 },
  { genre: 'post-punk', score: 7 },
  { genre: 'noise rock', score: 5 },
  { genre: 'dream pop', score: 5 },
  { genre: 'taiwanese rock', score: 5 },
  { genre: 'math rock', score: 4 },
  { genre: 'indie pop', score: 4 },
  { genre: 'punk rock', score: 4 },
  { genre: 'experimental', score: 4 },
  { genre: 'shoegaze', score: 3 },
  { genre: 'folk rock', score: 3 },
  { genre: 'post-rock', score: 3 },
  { genre: 'taiwanese hip hop', score: 3 },
  { genre: 'taiwanese folk', score: 2 },
]

const twIndieAudioProfile: AudioProfile = {
  popularity: 0.53,
  diversity: 0.82,
  mainstream: 0.38,
  freshness: 0.78,
}

// ============================================================
// Demo 角色定義
// ============================================================

export interface DemoCharacter {
  id: string
  label: string
  subtitle: string
  emoji: string
  profile: UserProfile
  taste: MusicTaste
}

export const DEMO_CHARACTERS: DemoCharacter[] = [
  {
    id: 'demo_mandopop',
    label: '華語流行樂迷',
    subtitle: '周杰倫 / 五月天 / 林俊傑',
    emoji: '\uD83C\uDDF9\uD83C\uDDFC',
    profile: {
      id: 'demo_mandopop',
      displayName: '華語流行樂迷',
      imageUrl:
        'https://api.dicebear.com/9.x/adventurer/png?seed=mandopop&size=200',
      accessToken: 'demo_token_mandopop',
      tokenExpiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
    },
    taste: {
      userId: 'demo_mandopop',
      analyzedAt: Date.now(),
      topArtists: mandopopArtists,
      topTracks: mandopopTracks,
      topGenres: mandopopGenres,
      audioProfile: mandopopAudioProfile,
    },
  },
  {
    id: 'demo_kpop',
    label: 'K-Pop 狂粉',
    subtitle: 'BTS / BLACKPINK / NewJeans',
    emoji: '\uD83C\uDDF0\uD83C\uDDF7',
    profile: {
      id: 'demo_kpop',
      displayName: 'K-Pop 狂粉',
      imageUrl:
        'https://api.dicebear.com/9.x/adventurer/png?seed=kpop&size=200',
      accessToken: 'demo_token_kpop',
      tokenExpiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
    },
    taste: {
      userId: 'demo_kpop',
      analyzedAt: Date.now(),
      topArtists: kpopArtists,
      topTracks: kpopTracks,
      topGenres: kpopGenres,
      audioProfile: kpopAudioProfile,
    },
  },
  {
    id: 'demo_twindie',
    label: '聽團仔',
    subtitle: '落日飛車 / 草東沒有派對 / 大象體操',
    emoji: '\uD83E\uDD18',
    profile: {
      id: 'demo_twindie',
      displayName: '聽團仔',
      imageUrl:
        'https://api.dicebear.com/9.x/adventurer/png?seed=twindie&size=200',
      accessToken: 'demo_token_twindie',
      tokenExpiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
    },
    taste: {
      userId: 'demo_twindie',
      analyzedAt: Date.now(),
      topArtists: twIndieArtists,
      topTracks: twIndieTracks,
      topGenres: twIndieGenres,
      audioProfile: twIndieAudioProfile,
    },
  },
]
