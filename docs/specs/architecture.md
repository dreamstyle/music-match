# Music Match 系統架構文件

> 版本：1.2.0 | 日期：2026-03-13

## 專案概述

Music Match 是一個音樂品味配對網站，使用者透過 Spotify 登入後，可以分析自己的聽歌紀錄，並與朋友比較音樂品味，產生有趣的視覺化報告。

---

## 技術棧

| 層級     | 技術                                                            |
| -------- | --------------------------------------------------------------- |
| 框架     | Next.js 15 (App Router)                                         |
| 語言     | TypeScript (strict mode)                                        |
| 樣式     | Tailwind CSS v4                                                 |
| 認證     | Spotify OAuth 2.0 (PKCE)                                        |
| 資料存儲 | localStorage（真實使用者）+ sessionStorage（Demo）+ URL sharing |
| 部署     | Vercel                                                          |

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
  id: string
  displayName: string
  imageUrl: string | null
  accessToken: string
  tokenExpiresAt: number // timestamp
}
```

### MusicTaste（分析結果）

```typescript
interface MusicTaste {
  userId: string
  analyzedAt: number // timestamp
  topArtists: Artist[] // 最多 20 筆
  topTracks: Track[] // 最多 20 筆
  topGenres: GenreScore[] // 從 artists 聚合
  audioProfile: AudioProfile
}

interface Artist {
  id: string
  name: string
  genres: string[]
  popularity: number
  imageUrl: string | null
}

interface Track {
  id: string
  name: string
  artistNames: string[]
  previewUrl: string | null
}

interface GenreScore {
  genre: string
  score: number // 0-100，基於出現頻率
}

interface AudioProfile {
  // 各指標為 0-1，由 artists + tracks 資料推算（不依賴 Spotify Audio Features API）
  popularity: number // 藝人平均人氣（來自 artist.popularity）
  diversity: number // 曲風多樣性（來自 unique genres 數量）
  mainstream: number // 主流程度（來自 top 5 藝人 popularity 平均）
  freshness: number // 品味廣度（artist 多樣性 + genre 多樣性綜合）
}
```

> **重要**：AudioProfile 不再依賴 Spotify Audio Features API（該 API 已於 2024/11 對新應用程式限制存取）。
> 所有指標均由 `top-artists` 和 `top-tracks` 資料推算。詳見[品味相似度演算法](#品味相似度演算法)。

### MatchResult（分享用）

```typescript
interface MatchResult {
  userA: PublicTasteSnapshot
  userB: PublicTasteSnapshot
  score: number // 0-100 整體相似度
  breakdown: {
    genres: number // genres 相似度
    artists: number // 共同 artists 分數
    audioProfile: number // audio 特徵相似度
  }
  commonArtists: string[]
  commonGenres: string[]
  generatedAt: number
}

interface PublicTasteSnapshot {
  displayName: string
  imageUrl: string | null
  topGenres: GenreScore[]
  topArtists: Artist[]
  audioProfile: AudioProfile
}
```

---

## API 路由設計（Next.js Route Handlers）

```
app/
  api/
    auth/
      login/route.ts       GET  — 產生 PKCE，導向 Spotify 授權頁
      callback/route.ts    GET  — 用 code 換 token，存 localStorage，導回首頁
      logout/route.ts      POST — 清除 localStorage token
    spotify/
      profile/route.ts     GET  — 取得目前使用者資料
      top-artists/route.ts GET  — 取得 top artists（?time_range=medium_term）
      top-tracks/route.ts  GET  — 取得 top tracks
```

> **注意**：access_token 透過 Authorization header 傳給 Route Handler，Route Handler 再 proxy 給 Spotify API，避免 CORS 問題。

> **已移除**：`/api/spotify/audio-features` — Spotify 於 2024/11 限制 Audio Features API 的存取，新建立的應用程式無法使用此端點。AudioProfile 改由 artists/tracks 資料推算（見品味相似度演算法）。

---

## 品味相似度演算法

### 整體分數計算

```
總分 = genres_score * 0.45 + artists_score * 0.40 + audio_score * 0.15
```

### Genres 相似度（45%）

使用 **Jaccard Similarity**：

```typescript
function calcGenresScore(a: GenreScore[], b: GenreScore[]): number {
  const genresA = new Set(a.map((g) => g.genre))
  const genresB = new Set(b.map((g) => g.genre))
  const intersection = [...genresA].filter((g) => genresB.has(g))
  const union = new Set([...genresA, ...genresB])
  if (union.size === 0) return 0
  return (intersection.length / union.size) * 100
}
```

### Artists 相似度（40%）

共同 artists 數量佔總 unique artists 比例：

```typescript
function calcArtistsScore(a: Artist[], b: Artist[]): number {
  const idsA = new Set(a.map((x) => x.id))
  const idsB = new Set(b.map((x) => x.id))
  const common = [...idsA].filter((id) => idsB.has(id))
  const union = new Set([...idsA, ...idsB])
  if (union.size === 0) return 0
  return (common.length / union.size) * 100
}
```

### Audio Profile 相似度（15%）

比較 4 個推算維度的絕對差值平均，缺值時以 0.5 補足：

```typescript
function calcAudioScore(a: AudioProfile, b: AudioProfile): number {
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
```

### AudioProfile 計算邏輯（`computeAudioProfile`）

由於 Spotify Audio Features API 已限制，AudioProfile 改由 `top-artists` 和 `top-tracks` 資料推算，並實作智慧降級機制：

| 維度         | 有 `popularity` 資料               | 無 `popularity` 資料（降級）      |
| ------------ | ---------------------------------- | --------------------------------- |
| `popularity` | artist.popularity 平均 / 100       | 依 artists 數量推估（× 0.7 係數） |
| `diversity`  | unique genres 數 / 20 上限         | unique artists 數 / 15 × 0.6      |
| `mainstream` | top 5 artist popularity 平均 / 100 | tracks 中重複出現藝人的集中程度   |
| `freshness`  | (artistRatio + diversity) / 2      | artistRatio × 0.8                 |

降級情境：Spotify Development Mode 下，部分帳號的 `genres` 和 `popularity` 欄位可能為空。`computeAudioProfile` 偵測到缺資料時自動切換推算方式，確保結果仍有意義。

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
    page.tsx                 # 首頁（Landing Page）—— 進入時自動執行 clearDemo()
    layout.tsx
    error.tsx                # 全域 Error Boundary
    not-found.tsx            # 404 頁面
    sitemap.ts               # SEO sitemap
    auth/
      callback/
        page.tsx             # OAuth callback 處理（擷取 URL token 存入 localStorage）
    dashboard/
      page.tsx               # 真實使用者：分析結果儀表板
    match/
      page.tsx               # 真實使用者：配對結果頁
    demo/
      dashboard/
        page.tsx             # Demo 模式：分析結果儀表板（受 DemoGuard 保護）
      match/
        page.tsx             # Demo 模式：配對結果頁（受 DemoGuard 保護）
    api/
      auth/
        login/route.ts       # GET — PKCE 登入
        callback/route.ts    # GET — OAuth callback，換 token
        logout/route.ts      # POST — 登出
      spotify/
        profile/route.ts     # GET — 取得使用者資料
        top-artists/route.ts # GET — 取得 top artists
        top-tracks/route.ts  # GET — 取得 top tracks
  components/
    ui/                      # 通用 UI 元件（NavBar, Button, Card, Avatar...）
    auth/
      SpotifyLoginButton.tsx
      DemoSelector.tsx       # Demo 角色選擇器
      DemoGuard.tsx          # Demo 路由守衛（sessionStorage 驗證）
    dashboard/
      TasteChart.tsx         # Radar Chart（audio profile）
      TopArtistsList.tsx
      TopTracksList.tsx
      GenreCloud.tsx
    match/
      MatchScoreCard.tsx
      BreakdownChart.tsx
      CommonArtists.tsx
  lib/
    spotify/
      client.ts              # Spotify API 呼叫封裝（fetchUserProfile, fetchTopArtists, fetchTopTracks）
      auth.ts                # PKCE 工具函式 + token exchange
      types.ts               # Spotify API 回應型別 + App domain 型別
    analysis/
      taste.ts               # MusicTaste 分析邏輯 + computeAudioProfile（含降級）
      similarity.ts          # 相似度演算法（genres 45% + artists 40% + audio 15%）
      share.ts               # Base64 序列化/反序列化 + Zod 驗證
    demo/
      data.ts                # Demo 角色靜態資料（6 個角色）
    storage/
      index.ts               # localStorage（真實資料）+ sessionStorage（Demo）封裝
    api-utils.ts             # 統一錯誤處理 + token 提取
  docs/
    specs/
      architecture.md        # 本文件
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

## Demo 模式架構

為了讓未登入的訪客和 Spotify Development Mode 限制下的使用者也能體驗完整功能，專案實作了 Demo 模式。

### Storage 隔離策略

Demo 資料與真實使用者資料使用不同的 Storage，確保互不干擾：

| 資料類型                                      | Storage            | 說明                                          |
| --------------------------------------------- | ------------------ | --------------------------------------------- |
| 真實使用者資料（`UserProfile`, `MusicTaste`） | **localStorage**   | 跨 session 持久化，key prefix `musicmatch_`   |
| Demo 資料（`UserProfile`, `MusicTaste`）      | **sessionStorage** | 分頁關閉即清除，key prefix `musicmatch_demo_` |

Storage API 封裝於 `lib/storage/index.ts`：

- `getUserProfile()` / `setUserProfile()` / `getMusicTaste()` / `setMusicTaste()` — localStorage
- `getDemoProfile()` / `setDemoProfile()` / `getDemoTaste()` / `setDemoTaste()` — sessionStorage
- `isDemoMode()` — 檢查 sessionStorage 是否有 demo profile
- `clearAuth()` — 清除 localStorage 真實資料
- `clearDemo()` — 清除 sessionStorage demo 資料

### 首頁自動清除機制

`app/page.tsx`（Landing Page）在 `useEffect` 中執行 `clearDemo()`。

作用：使用者從 Demo 路由導回首頁時，自動清除 sessionStorage 的 demo 資料，確保下次重新選擇角色時是乾淨的狀態。

### DemoGuard 路由守衛

`components/auth/DemoGuard.tsx` 包裝 Demo 頁面，在 client-side `useEffect` 中呼叫 `isDemoMode()`：

- 若 sessionStorage **有** demo profile → 渲染子元件
- 若 sessionStorage **無** demo profile → 導向 `/`（首頁）

因為 sessionStorage 無法在 SSR 讀取，守衛邏輯必須在 client-side 執行，過渡期間顯示 loading spinner。

### Demo 獨立路由

Demo 流程有獨立的路由，與真實使用者流程完全隔離：

| 路由              | 說明                                |
| ----------------- | ----------------------------------- |
| `/demo/dashboard` | Demo 儀表板（讀取 sessionStorage）  |
| `/demo/match`     | Demo 配對結果（自動與其他角色比較） |

`/demo/match` 會自動從 `DEMO_CHARACTERS` 中找第一個不是目前角色的角色進行比較，不需要分享連結。

### 資料來源：`lib/demo/data.ts`

定義 **6 個**預設角色（`DEMO_CHARACTERS`），每個角色包含完整的 `UserProfile` 和 `MusicTaste`：

| 角色 ID         | 標籤         | 代表藝人                           |
| --------------- | ------------ | ---------------------------------- |
| `demo_rock`     | Rock Soul    | Radiohead, Arctic Monkeys, Nirvana |
| `demo_electro`  | Party Mode   | Daft Punk, Flume, Jamie xx         |
| `demo_pop`      | Pop Star     | Taylor Swift, Dua Lipa, SZA        |
| `demo_mandopop` | 華語流行樂迷 | 周杰倫, 五月天, 林俊傑             |
| `demo_kpop`     | K-Pop 狂粉   | BTS, BLACKPINK, NewJeans           |
| `demo_twindie`  | 聽團仔       | 落日飛車, 草東沒有派對, 大象體操   |

每個角色的 `tokenExpiresAt` 設為 1 年後，Demo token 以 `demo_token_` 前綴識別，不會觸發實際的 Spotify API 呼叫。

### Demo 選擇元件：`DemoSelector`

`DemoSelector` 元件在 Landing Page 提供角色選擇介面。使用者選擇角色後：

1. 將角色的 `UserProfile` 和 `MusicTaste` 寫入 sessionStorage
2. 導向 `/demo/dashboard`

整個 Demo 流程無需 Spotify 帳號授權。

---

## Spotify API 限制備註

### Development Mode 限制

Spotify Developer App 在 Development Mode 下有以下限制：

| 限制項目           | 說明                                       |
| ------------------ | ------------------------------------------ |
| 使用者上限         | **25 人**（需手動在 Dashboard 加入白名單） |
| Genres 資料        | 部分帳號的 `artist.genres` 可能回傳空陣列  |
| Popularity 資料    | 部分帳號的 `artist.popularity` 可能為 0    |
| Audio Features API | **2024/11 起對新應用程式限制存取**         |

`computeAudioProfile` 的智慧降級機制（見品味相似度演算法）專為處理 genres/popularity 缺資料的情況設計。若需開放給超過 25 位使用者，需向 Spotify 申請 Quota Extension。

---

## 開發階段規劃

| 階段 | 任務                                  |
| ---- | ------------------------------------- |
| 1    | 專案初始化、Spotify OAuth 整合        |
| 2    | Spotify API 資料抓取、MusicTaste 分析 |
| 3    | 視覺化元件（Chart、排行榜）           |
| 4    | 配對演算法、分享功能                  |
| 5    | UI 美化、Landing Page、Demo 模式      |
