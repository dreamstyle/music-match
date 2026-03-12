# Music Match 系統架構文件

> 版本：1.0.0 | 日期：2026-03-12

## 專案概述

Music Match 是一個音樂品味配對網站，使用者透過 Spotify 登入後，可以分析自己的聽歌紀錄，並與朋友比較音樂品味，產生有趣的視覺化報告。

---

## 技術棧

| 層級 | 技術 |
|------|------|
| 框架 | Next.js 15 (App Router) |
| 語言 | TypeScript (strict mode) |
| 樣式 | Tailwind CSS v4 |
| 認證 | Spotify OAuth 2.0 (PKCE) |
| 資料存儲 | localStorage（客戶端）+ URL sharing |
| 部署 | Vercel |

---

## Spotify OAuth 2.0 整合流程

採用 **Authorization Code with PKCE** 流程（前端安全，不需要 client secret 在瀏覽器）。

```
使用者點擊「Spotify 登入」
  ↓
產生 code_verifier + code_challenge (PKCE)
  ↓
導向 Spotify 授權頁面
  https://accounts.spotify.com/authorize
  ?client_id=...
  &redirect_uri=...
  &scope=user-top-read user-read-private
  &code_challenge_method=S256
  &code_challenge=...
  ↓
使用者授權後，Spotify 導回 /auth/callback?code=...
  ↓
Route Handler 用 code + code_verifier 換取 access_token
  ↓
將 token 存至 localStorage，導向首頁
```

### 所需 Spotify Scopes

- `user-top-read` — 讀取使用者 top artists / top tracks
- `user-read-private` — 讀取使用者基本資料

---

## 資料模型

### UserProfile（本地存儲）

```typescript
interface UserProfile {
  id: string;
  displayName: string;
  imageUrl: string | null;
  accessToken: string;
  tokenExpiresAt: number; // timestamp
}
```

### MusicTaste（分析結果）

```typescript
interface MusicTaste {
  userId: string;
  analyzedAt: number; // timestamp
  topArtists: Artist[];     // 最多 20 筆
  topTracks: Track[];       // 最多 20 筆
  topGenres: GenreScore[];  // 從 artists 聚合
  audioProfile: AudioProfile;
}

interface Artist {
  id: string;
  name: string;
  genres: string[];
  popularity: number;
  imageUrl: string | null;
}

interface Track {
  id: string;
  name: string;
  artistNames: string[];
  previewUrl: string | null;
}

interface GenreScore {
  genre: string;
  score: number; // 0-100，基於出現頻率
}

interface AudioProfile {
  // 各指標為 0-1 的平均值，來自 Spotify Audio Features
  energy: number;
  valence: number;      // 情緒正負向
  danceability: number;
  acousticness: number;
  instrumentalness: number;
}
```

### MatchResult（分享用）

```typescript
interface MatchResult {
  userA: PublicTasteSnapshot;
  userB: PublicTasteSnapshot;
  score: number;          // 0-100 整體相似度
  breakdown: {
    genres: number;       // genres 相似度
    artists: number;      // 共同 artists 分數
    audioProfile: number; // audio 特徵相似度
  };
  commonArtists: string[];
  commonGenres: string[];
  generatedAt: number;
}

interface PublicTasteSnapshot {
  displayName: string;
  imageUrl: string | null;
  topGenres: GenreScore[];
  topArtists: Artist[];
  audioProfile: AudioProfile;
}
```

---

## API 路由設計（Next.js Route Handlers）

```
app/
  api/
    auth/
      login/route.ts          GET  — 產生 PKCE，導向 Spotify 授權頁
      callback/route.ts       GET  — 用 code 換 token，存 localStorage，導回首頁
      logout/route.ts         POST — 清除 localStorage token
    spotify/
      profile/route.ts        GET  — 取得目前使用者資料
      top-artists/route.ts    GET  — 取得 top artists（?time_range=medium_term）
      top-tracks/route.ts     GET  — 取得 top tracks
      audio-features/route.ts GET  — 批次取得 tracks 的 audio features
```

> **注意**：access_token 透過 Authorization header 傳給 Route Handler，Route Handler 再 proxy 給 Spotify API，避免 CORS 問題。

---

## 品味相似度演算法

### 整體分數計算

```
總分 = genres_score * 0.4 + artists_score * 0.4 + audio_score * 0.2
```

### Genres 相似度（40%）

使用 **Jaccard Similarity** 的加權版本：

```typescript
function calcGenresScore(a: GenreScore[], b: GenreScore[]): number {
  const genresA = new Set(a.map(g => g.genre));
  const genresB = new Set(b.map(g => g.genre));
  const intersection = [...genresA].filter(g => genresB.has(g));
  const union = new Set([...genresA, ...genresB]);
  return (intersection.length / union.size) * 100;
}
```

### Artists 相似度（40%）

共同 artists 數量佔總 unique artists 比例：

```typescript
function calcArtistsScore(a: Artist[], b: Artist[]): number {
  const idsA = new Set(a.map(x => x.id));
  const idsB = new Set(b.map(x => x.id));
  const common = [...idsA].filter(id => idsB.has(id));
  const union = new Set([...idsA, ...idsB]);
  return (common.length / union.size) * 100;
}
```

### Audio Profile 相似度（20%）

各維度差值平均後轉換為相似度：

```typescript
function calcAudioScore(a: AudioProfile, b: AudioProfile): number {
  const keys: (keyof AudioProfile)[] = [
    'energy', 'valence', 'danceability', 'acousticness', 'instrumentalness'
  ];
  const avgDiff = keys.reduce((sum, k) => sum + Math.abs(a[k] - b[k]), 0) / keys.length;
  return (1 - avgDiff) * 100;
}
```

---

## 分享機制

配對結果透過 **URL 分享**，不需後端：

1. 使用者 A 完成分析後，將 `MusicTaste` 序列化為 Base64 編碼
2. 產生分享連結：`/match?data=<base64>`
3. 使用者 B 開啟連結後，系統自動與 B 的 taste 比對
4. 顯示雙方的配對結果頁面

---

## 專案目錄結構

```
music-match/
  app/
    (auth)/
      login/
        page.tsx             # 登入頁
    auth/
      callback/
        page.tsx             # OAuth callback 處理
    dashboard/
      page.tsx               # 分析結果儀表板
    match/
      page.tsx               # 配對結果頁
    api/
      auth/
        login/route.ts
        callback/route.ts
        logout/route.ts
      spotify/
        profile/route.ts
        top-artists/route.ts
        top-tracks/route.ts
        audio-features/route.ts
    layout.tsx
    page.tsx                 # 首頁（Landing Page）
  components/
    ui/                      # 通用 UI 元件
      Button.tsx
      Card.tsx
      Avatar.tsx
    auth/
      SpotifyLoginButton.tsx
    dashboard/
      TasteChart.tsx         # Radar Chart（audio profile）
      TopArtistsList.tsx
      GenreCloud.tsx
    match/
      MatchScoreCard.tsx
      BreakdownChart.tsx
      CommonArtists.tsx
  lib/
    spotify/
      client.ts              # Spotify API 呼叫封裝
      auth.ts                # PKCE 工具函式
      types.ts               # Spotify API 回應型別
    analysis/
      taste.ts               # MusicTaste 分析邏輯
      similarity.ts          # 相似度演算法
      share.ts               # Base64 序列化/反序列化
    storage/
      index.ts               # localStorage 封裝（型別安全）
  hooks/
    useSpotifyAuth.ts        # 認證狀態管理
    useMusicTaste.ts         # 分析資料 fetch + 快取
  docs/
    architecture.md          # 本文件
  .env.local                 # SPOTIFY_CLIENT_ID, NEXT_PUBLIC_APP_URL
```

---

## 環境變數

```bash
# .env.local
SPOTIFY_CLIENT_ID=your_client_id
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> PKCE 流程不需要 `SPOTIFY_CLIENT_SECRET`，提升安全性。

---

## 開發階段規劃

| 階段 | 任務 |
|------|------|
| 1 | 專案初始化、Spotify OAuth 整合 |
| 2 | Spotify API 資料抓取、MusicTaste 分析 |
| 3 | 視覺化元件（Chart、排行榜） |
| 4 | 配對演算法、分享功能 |
| 5 | UI 美化、Landing Page |
