# Music Match 後端 API 規範文件

> 版本：1.1.0 | 日期：2026-03-13

---

## 1. API 總覽

### 認證端點

| Method | Path                 | 說明                               | 認證需求           |
| ------ | -------------------- | ---------------------------------- | ------------------ |
| GET    | `/api/auth/login`    | 發起 Spotify OAuth PKCE 登入流程   | 無                 |
| GET    | `/api/auth/callback` | Spotify OAuth callback，交換 token | 無（Spotify 導回） |
| POST   | `/api/auth/logout`   | 登出，配合前端清除 localStorage    | 無                 |

### Spotify 資料代理端點

| Method  | Path                              | 說明                                  | 認證需求         |
| ------- | --------------------------------- | ------------------------------------- | ---------------- |
| GET     | `/api/spotify/profile`            | 取得使用者 Spotify 基本資料           | Bearer Token     |
| GET     | `/api/spotify/top-artists`        | 取得使用者 top artists                | Bearer Token     |
| GET     | `/api/spotify/top-tracks`         | 取得使用者 top tracks                 | Bearer Token     |
| ~~GET~~ | ~~`/api/spotify/audio-features`~~ | ~~批次取得 tracks 的 audio features~~ | ~~Bearer Token~~ |

> **`/api/spotify/audio-features` 已移除**：Spotify 於 2024/11 限制 Audio Features API，新建立的應用程式無法存取此端點。AudioProfile 改由 `top-artists` 和 `top-tracks` 資料推算，詳見[第 6 節品味相似度演算法](#6-品味相似度演算法)。

---

## 2. 認證機制

### 2.1 PKCE OAuth 2.0 流程

本專案採用 **Authorization Code with PKCE (Proof Key for Code Exchange)** 流程，不需要 `client_secret` 暴露在前端。

```
1. 使用者點擊「Spotify 登入」
   → 前端導向 GET /api/auth/login

2. Server 產生 PKCE 參數：
   - code_verifier（32 bytes 隨機值，Base64URL 編碼）
   - code_challenge = SHA-256(code_verifier)，Base64URL 編碼
   - state（16 bytes 隨機值，CSRF 防護）

3. Server 將 code_verifier 和 state 存入 HttpOnly Cookie
   → 302 Redirect 至 Spotify 授權頁

4. 使用者在 Spotify 頁面授權
   → Spotify 導回 GET /api/auth/callback?code=...&state=...

5. Server 驗證 state 是否與 Cookie 中的一致（CSRF 防護）
   → 用 code + code_verifier 向 Spotify Token API 換取 access_token

6. 清除 HttpOnly Cookie
   → 302 Redirect 至 /auth/callback?access_token=...&expires_in=...

7. 前端 callback 頁面擷取 token 並存入 localStorage
```

### 2.2 HttpOnly Cookie 使用方式

| Cookie 名稱             | 用途                          | 屬性                                                               |
| ----------------------- | ----------------------------- | ------------------------------------------------------------------ |
| `spotify_code_verifier` | 暫存 PKCE code_verifier       | `httpOnly`, `sameSite: lax`, `maxAge: 600`, `secure`（production） |
| `spotify_auth_state`    | 暫存 OAuth state（CSRF 防護） | `httpOnly`, `sameSite: lax`, `maxAge: 600`, `secure`（production） |

Cookie 在 callback 完成後立即刪除，僅在 OAuth 流程的 10 分鐘視窗內存在。

### 2.3 Token 生命週期

- Spotify access_token 有效期通常為 **3600 秒（1 小時）**
- Token 存於前端 `localStorage`，包含 `tokenExpiresAt` timestamp
- 前端透過 `isTokenExpired()` 檢查是否過期
- Token 過期後需重新登入（目前不實作 refresh token）

### 2.4 Spotify Scopes

| Scope               | 用途                                   |
| ------------------- | -------------------------------------- |
| `user-top-read`     | 讀取使用者的 top artists 和 top tracks |
| `user-read-private` | 讀取使用者基本資料（顯示名稱、頭像）   |

---

## 3. 端點詳細規格

### 3.1 GET /api/auth/login

**說明：** 發起 Spotify OAuth PKCE 登入流程。產生 PKCE 參數後，設定 HttpOnly Cookie 並 redirect 至 Spotify 授權頁。

**認證需求：** 無

**Request：** 無參數

**Response：**

| 情境         | Status | 行為                                                     |
| ------------ | ------ | -------------------------------------------------------- |
| 成功         | 302    | Redirect 至 `https://accounts.spotify.com/authorize?...` |
| 環境變數缺失 | 500    | `{ "error": "Failed to initiate Spotify login" }`        |

**設定的 Cookie：**

- `spotify_code_verifier` — PKCE code_verifier
- `spotify_auth_state` — OAuth state

---

### 3.2 GET /api/auth/callback

**說明：** Spotify OAuth callback 端點。驗證 state、用 authorization code 換取 access_token，然後 redirect 至前端 callback 頁面。

**認證需求：** 無（由 Spotify 導回）

**Request Query Parameters：**

| 參數    | 型別   | 必填 | 說明                                   |
| ------- | ------ | ---- | -------------------------------------- |
| `code`  | string | 是   | Spotify 回傳的 authorization code      |
| `state` | string | 是   | OAuth state（用於 CSRF 驗證）          |
| `error` | string | 否   | Spotify 回傳的錯誤（使用者拒絕授權等） |

**Response：**

| 情境               | Status | 行為                                                         |
| ------------------ | ------ | ------------------------------------------------------------ |
| 成功               | 302    | Redirect 至 `/auth/callback?access_token=...&expires_in=...` |
| 使用者拒絕授權     | 302    | Redirect 至 `/?error={spotify_error}`                        |
| 缺少 code 或 state | 302    | Redirect 至 `/?error=missing_params`                         |
| State 不匹配       | 302    | Redirect 至 `/?error=state_mismatch`                         |
| Code verifier 缺失 | 302    | Redirect 至 `/?error=missing_verifier`                       |
| Token 交換失敗     | 302    | Redirect 至 `/?error=token_exchange_failed`                  |

**行為：** 成功時清除 `spotify_code_verifier` 和 `spotify_auth_state` Cookie。

---

### 3.3 POST /api/auth/logout

**說明：** 登出端點。目前主要由前端處理（清除 localStorage），此端點供未來伺服器端清理使用。

**認證需求：** 無

**Request：** 無 body

**成功 Response (200)：**

```json
{
  "success": true
}
```

---

### 3.4 GET /api/spotify/profile

**說明：** 取得目前使用者的 Spotify 基本資料。作為 Spotify API 的代理，避免前端直接呼叫時的 CORS 問題。

**認證需求：** Bearer Token（`Authorization: Bearer <access_token>`）

**Request：** 無參數

**成功 Response (200)：**

```json
{
  "id": "spotify_user_123",
  "displayName": "Nate",
  "imageUrl": "https://i.scdn.co/image/ab6775700000ee85..."
}
```

**欄位說明：**

| 欄位          | 型別           | 說明                                   |
| ------------- | -------------- | -------------------------------------- |
| `id`          | string         | Spotify 使用者 ID                      |
| `displayName` | string         | 顯示名稱（若為 null 則回傳 "Unknown"） |
| `imageUrl`    | string \| null | 頭像 URL，無頭像時為 null              |

**錯誤 Response：** 參見[統一錯誤處理](#5-錯誤處理規範)

---

### 3.5 GET /api/spotify/top-artists

**說明：** 取得使用者的 top artists，支援不同時間範圍和數量限制。

**認證需求：** Bearer Token

**Request Query Parameters（Zod 驗證）：**

| 參數         | 型別   | 必填 | 預設值          | 驗證規則                                           | 說明     |
| ------------ | ------ | ---- | --------------- | -------------------------------------------------- | -------- |
| `time_range` | string | 否   | `"medium_term"` | `enum: ["short_term", "medium_term", "long_term"]` | 時間範圍 |
| `limit`      | number | 否   | `20`            | `int, min: 1, max: 50`                             | 回傳筆數 |

**時間範圍說明：**

- `short_term` — 近 4 週
- `medium_term` — 近 6 個月
- `long_term` — 歷史所有資料

**成功 Response (200)：**

```json
{
  "artists": [
    {
      "id": "0TnOYISbd1XYRBk9myaseg",
      "name": "Pitbull",
      "genres": ["dance pop", "latin hip hop", "reggaeton"],
      "popularity": 82,
      "imageUrl": "https://i.scdn.co/image/ab6761610000e5eb..."
    }
  ],
  "total": 20
}
```

**欄位說明：**

| 欄位                   | 型別           | 說明               |
| ---------------------- | -------------- | ------------------ |
| `artists`              | Artist[]       | Artist 物件陣列    |
| `artists[].id`         | string         | Spotify artist ID  |
| `artists[].name`       | string         | Artist 名稱        |
| `artists[].genres`     | string[]       | 相關音樂類型       |
| `artists[].popularity` | number         | 人氣指數 (0-100)   |
| `artists[].imageUrl`   | string \| null | Artist 圖片 URL    |
| `total`                | number         | 回傳的 artist 總數 |

**錯誤 Response：** 參見[統一錯誤處理](#5-錯誤處理規範)

---

### 3.6 GET /api/spotify/top-tracks

**說明：** 取得使用者的 top tracks，支援不同時間範圍和數量限制。

**認證需求：** Bearer Token

**Request Query Parameters（Zod 驗證）：**

| 參數         | 型別   | 必填 | 預設值          | 驗證規則                                           | 說明     |
| ------------ | ------ | ---- | --------------- | -------------------------------------------------- | -------- |
| `time_range` | string | 否   | `"medium_term"` | `enum: ["short_term", "medium_term", "long_term"]` | 時間範圍 |
| `limit`      | number | 否   | `20`            | `int, min: 1, max: 50`                             | 回傳筆數 |

**成功 Response (200)：**

```json
{
  "tracks": [
    {
      "id": "11dFghVXANMlKmJXsNCbNl",
      "name": "Cut To The Feeling",
      "artistNames": ["Carly Rae Jepsen"],
      "previewUrl": "https://p.scdn.co/mp3-preview/...",
      "albumImageUrl": "https://i.scdn.co/image/ab67616d0000b273..."
    }
  ],
  "total": 20
}
```

**欄位說明：**

| 欄位                     | 型別           | 說明              |
| ------------------------ | -------------- | ----------------- |
| `tracks`                 | Track[]        | Track 物件陣列    |
| `tracks[].id`            | string         | Spotify track ID  |
| `tracks[].name`          | string         | 歌曲名稱          |
| `tracks[].artistNames`   | string[]       | 演出者名稱列表    |
| `tracks[].previewUrl`    | string \| null | 30 秒預覽音訊 URL |
| `tracks[].albumImageUrl` | string \| null | 專輯封面 URL      |
| `total`                  | number         | 回傳的 track 總數 |

**錯誤 Response：** 參見[統一錯誤處理](#5-錯誤處理規範)

---

### ~~3.7 GET /api/spotify/audio-features~~ （已移除）

> **此端點已移除。**
>
> **原因：** Spotify 於 2024/11 限制 Audio Features API 的存取權限，2024/11 之後建立的 Spotify App 無法呼叫此端點，會收到 `403 Forbidden`。
>
> **替代方案：** `AudioProfile` 改由 `lib/analysis/taste.ts` 的 `computeAudioProfile()` 函式計算，輸入資料為 `top-artists`（popularity、genres）和 `top-tracks`（artist 多樣性）。4 個新維度（popularity、diversity、mainstream、freshness）取代原本的 5 個 Audio Features 維度（energy、valence、danceability、acousticness、instrumentalness）。

---

## 4. 資料型別定義

### 4.1 Spotify API 型別 vs App Domain 型別

以下為 Spotify API 原始回傳型別與 App 內部使用型別的對照：

#### SpotifyArtist → Artist

| Spotify API 欄位 | App Domain 欄位 | 轉換邏輯                    |
| ---------------- | --------------- | --------------------------- |
| `id`             | `id`            | 直接對應                    |
| `name`           | `name`          | 直接對應                    |
| `genres`         | `genres`        | 直接對應                    |
| `popularity`     | `popularity`    | 直接對應                    |
| `images[0].url`  | `imageUrl`      | 取第一張圖，無圖片時為 null |

#### SpotifyTrack → Track

| Spotify API 欄位 | App Domain 欄位 | 轉換邏輯                |
| ---------------- | --------------- | ----------------------- |
| `id`             | `id`            | 直接對應                |
| `name`           | `name`          | 直接對應                |
| `artists[].name` | `artistNames`   | 提取 name 組成 string[] |
| `preview_url`    | `previewUrl`    | snake_case → camelCase  |

#### Artists + Tracks → AudioProfile（推算，非 API 欄位對應）

> Audio Features API 已移除，AudioProfile 改由以下推算邏輯產生：

| AudioProfile 維度 | 來源資料            | 推算邏輯                           |
| ----------------- | ------------------- | ---------------------------------- |
| `popularity`      | `artist.popularity` | 所有 artist popularity 平均 / 100  |
| `diversity`       | `artist.genres`     | unique genres 數 / 20（上限為 1）  |
| `mainstream`      | `artist.popularity` | top 5 artist popularity 平均 / 100 |
| `freshness`       | artists + tracks    | (artistRatio + diversity) / 2      |

各維度在缺資料時均有降級推算機制（見架構文件）。

### 4.2 App Domain TypeScript Interfaces

```typescript
interface UserProfile {
  id: string // Spotify 使用者 ID
  displayName: string // 顯示名稱
  imageUrl: string | null // 頭像 URL
  accessToken: string // Spotify access token
  tokenExpiresAt: number // Token 過期 timestamp (ms)
}

interface Artist {
  id: string
  name: string
  genres: string[]
  popularity: number // 0-100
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
  popularity: number // 0-1，藝人平均人氣
  diversity: number // 0-1，曲風多樣性
  mainstream: number // 0-1，主流程度
  freshness: number // 0-1，品味廣度
}

interface MusicTaste {
  userId: string
  analyzedAt: number // Timestamp (ms)
  topArtists: Artist[] // 最多 20 筆
  topTracks: Track[] // 最多 20 筆
  topGenres: GenreScore[] // 從 artists 聚合，依分數排序
  audioProfile: AudioProfile
}

interface PublicTasteSnapshot {
  displayName: string
  imageUrl: string | null
  topGenres: GenreScore[]
  topArtists: Artist[]
  audioProfile: AudioProfile
}

interface MatchResult {
  userA: PublicTasteSnapshot
  userB: PublicTasteSnapshot
  score: number // 0-100 整體相似度
  breakdown: {
    genres: number // 0-100
    artists: number // 0-100
    audioProfile: number // 0-100
  }
  commonArtists: string[] // 共同 artist 名稱
  commonGenres: string[] // 共同 genre 名稱
  generatedAt: number // Timestamp (ms)
}

type TimeRange = 'short_term' | 'medium_term' | 'long_term'
```

### 4.3 Zod Validation Schemas

#### Token Response Schema（`lib/spotify/auth.ts`）

```typescript
const TokenResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  scope: z.string(),
  expires_in: z.number(),
  refresh_token: z.string().optional(),
})
```

#### Top Artists / Top Tracks Query Schema（route handlers）

```typescript
const QuerySchema = z.object({
  time_range: z
    .enum(['short_term', 'medium_term', 'long_term'])
    .optional()
    .default('medium_term'),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
})
```

#### MusicTaste Schema（`lib/analysis/share.ts`，用於分享資料反序列化驗證）

```typescript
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
```

---

## 5. 錯誤處理規範

### 5.1 統一 Error Response 格式

所有 API 端點在錯誤時回傳統一格式：

```typescript
interface ApiErrorResponse {
  error: string // 人類可讀的錯誤訊息
  details?: string // 選填，提供額外除錯資訊（Zod 驗證錯誤、Spotify API 原始錯誤等）
}
```

**範例：**

```json
{
  "error": "Invalid query parameters",
  "details": "Expected 'short_term' | 'medium_term' | 'long_term' at time_range"
}
```

```json
{
  "error": "Spotify token expired or invalid"
}
```

### 5.2 HTTP Status Code 使用情境

| Status Code | 情境                                  | error 訊息                                       |
| ----------- | ------------------------------------- | ------------------------------------------------ |
| **400**     | Zod 驗證失敗（query params 格式錯誤） | `"Invalid query parameters"`                     |
| **401**     | 缺少或無效的 Authorization header     | `"Missing or invalid Authorization header"`      |
| **401**     | Spotify access token 過期或無效       | `"Spotify token expired or invalid"`             |
| **429**     | Spotify API rate limit                | `"Spotify rate limit exceeded, try again later"` |
| **500**     | 伺服器內部錯誤                        | `"Internal server error"`                        |
| **5xx**     | Spotify API 傳回的其他錯誤            | `"Spotify API error"`                            |

### 5.3 Spotify API 錯誤轉發

Spotify proxy 端點（`/api/spotify/*`）會將 Spotify API 錯誤轉換為統一格式：

1. **401** — Token 過期或無效，前端應引導使用者重新登入
2. **429** — Rate limit，前端應顯示提示並稍後重試
3. **其他 4xx/5xx** — 透過 `details` 欄位提供 Spotify 原始錯誤訊息

錯誤解析方式：從 `Error.message` 中以正則表達式 `Spotify API error \((\d+)\)` 擷取 HTTP status code。

### 5.4 認證端點錯誤處理

Auth 端點（login、callback）的錯誤透過 URL redirect 傳遞，不使用 JSON response：

| 錯誤 Query Param              | 說明                                         |
| ----------------------------- | -------------------------------------------- |
| `error={spotify_error}`       | Spotify 回傳的原始錯誤（如 `access_denied`） |
| `error=missing_params`        | Callback 缺少 code 或 state                  |
| `error=state_mismatch`        | CSRF state 驗證失敗                          |
| `error=missing_verifier`      | Cookie 中的 code_verifier 遺失               |
| `error=token_exchange_failed` | Authorization code 換 token 失敗             |

---

## 6. 品味相似度演算法

### 6.1 總分計算公式

```
總分 = genres_score * 0.45 + artists_score * 0.40 + audio_score * 0.15
```

結果四捨五入為 0-100 的整數。

### 6.2 Genres 相似度（權重 45%）

使用 **Jaccard Similarity**：

```
score = |A ∩ B| / |A ∪ B| * 100
```

- A、B 分別為兩位使用者的 genre 集合
- 當兩者都無 genre 時回傳 0

### 6.3 Artists 相似度（權重 40%）

使用共同 artist ID 的 Jaccard Similarity：

```
score = |共同 artists| / |所有 unique artists| * 100
```

### 6.4 Audio Profile 相似度（權重 15%）

4 個推算維度的絕對差值平均後轉換為相似度，缺值時以 0.5 補足：

```
avg_diff = (|pop_A - pop_B| + |div_A - div_B| + |main_A - main_B| + |fresh_A - fresh_B|) / 4
score = (1 - avg_diff) * 100
```

比較的 4 個維度：popularity、diversity、mainstream、freshness

> **權重調整說明**：genres 從 40% 提升至 45%，audio 從 20% 降至 15%。原因是新的 AudioProfile 維度為推算值而非 Spotify 原始數據，降低其權重可減少推算誤差對總分的影響。

### 6.5 分數標籤

| 分數範圍 | 標籤                               |
| -------- | ---------------------------------- |
| 90-100   | 你們根本是音樂靈魂伴侶！           |
| 70-89    | 品味超合拍，可以一起去音樂祭！     |
| 50-69    | 有交集但各有風格，互相推歌很適合！ |
| 30-49    | 品味南轅北轍，但這就是有趣的地方！ |
| 0-29     | 完全不同世界的人！來交換歌單吧！   |

---

## 7. 分享機制

配對結果透過 URL 分享，不需要後端資料庫：

1. 使用者 A 的 `MusicTaste` 透過 `encodeTasteForShare()` 序列化為 Base64 字串
2. 產生分享連結：`{APP_URL}/match?data={base64}`
3. 使用者 B 開啟連結後，`decodeTasteFromShare()` 反序列化並以 Zod schema 驗證
4. 前端自動與 B 的 taste 進行比對，顯示結果

---

## 8. 環境變數

| 變數名稱              | 必填 | 說明                                                   |
| --------------------- | ---- | ------------------------------------------------------ |
| `SPOTIFY_CLIENT_ID`   | 是   | Spotify Developer Dashboard 的 Client ID               |
| `NEXT_PUBLIC_APP_URL` | 是   | 應用程式 URL（如 `http://localhost:3000`），不含尾斜線 |

> PKCE 流程不需要 `SPOTIFY_CLIENT_SECRET`。

---

## 9. 檔案結構參考

```
app/api/
  auth/
    login/route.ts           # GET  — PKCE 登入
    callback/route.ts        # GET  — OAuth callback
    logout/route.ts          # POST — 登出
  spotify/
    profile/route.ts         # GET  — 使用者資料
    top-artists/route.ts     # GET  — Top artists
    top-tracks/route.ts      # GET  — Top tracks
lib/
  spotify/
    types.ts                 # 型別定義（Spotify API + App domain）
    auth.ts                  # PKCE 工具函式 + token exchange
    client.ts                # Spotify API client
  analysis/
    taste.ts                 # MusicTaste 建構邏輯 + computeAudioProfile（含降級機制）
    similarity.ts            # 相似度演算法（genres 45% + artists 40% + audio 15%）
    share.ts                 # Base64 序列化 + Zod 驗證
  demo/
    data.ts                  # Demo 角色靜態資料（6 個角色）
  storage/
    index.ts                 # localStorage 封裝
  api-utils.ts               # 統一錯誤處理 + token 提取
```
