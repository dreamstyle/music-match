# Music Match 後端開發規範

> 版本：1.0.0 | 日期：2026-03-12

本文件定義後端開發者在此專案中應遵循的開發規範，基於目前程式碼庫的實際模式整理而成。

---

## 1. 專案結構規範

### 1.1 目錄組織原則

```
app/api/          → Route Handlers（HTTP 層，只負責 request/response 處理）
lib/              → 核心商業邏輯與工具函式（不依賴 Next.js Request/Response）
  spotify/        → Spotify 相關（API client、認證、型別定義）
  analysis/       → 品味分析邏輯（演算法、序列化）
  storage/        → 資料存取封裝（localStorage）
  api-utils.ts    → API 層共用工具（錯誤處理、token 提取）
hooks/            → React custom hooks（前端使用）
docs/             → 文件
```

**職責分離原則：**

- `app/api/` 中的 Route Handler **只做三件事**：驗證輸入、呼叫 `lib/` 的函式、格式化回應。不在 Route Handler 中寫商業邏輯。
- `lib/` 中的模組**不依賴 Next.js 的 Request/Response 型別**，保持純粹的 TypeScript 函式，方便單元測試。
- `lib/api-utils.ts` 是例外——它提供 Route Handler 共用的 HTTP 層工具，可依賴 `NextResponse`。

### 1.2 檔案命名慣例

| 類型          | 命名規則                    | 範例                               |
| ------------- | --------------------------- | ---------------------------------- |
| Route Handler | `route.ts`（Next.js 慣例）  | `app/api/spotify/profile/route.ts` |
| 型別定義      | `types.ts`                  | `lib/spotify/types.ts`             |
| 工具模組      | `kebab-case.ts`             | `lib/api-utils.ts`                 |
| 功能模組      | `camelCase.ts` 或語意化名稱 | `lib/analysis/similarity.ts`       |
| 目錄 index    | `index.ts`                  | `lib/storage/index.ts`             |

---

## 2. API Route Handler 規範

### 2.1 寫法慣例

Route Handler 使用 **named export**，以 HTTP method 命名：

```typescript
// 正確
export async function GET(request: NextRequest) { ... }
export async function POST(request: NextRequest) { ... }

// 錯誤 — 不使用 default export
export default function handler() { ... }
```

### 2.2 Route Handler 結構模板

每個 Route Handler 遵循固定的三步驟結構：

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod/v4'
import {
  extractAccessToken,
  errorResponse,
  handleApiError,
} from '@/lib/api-utils'

// 1) 定義 Zod Schema（若有輸入參數）
const QuerySchema = z.object({
  // ...
})

export async function GET(request: NextRequest) {
  // 2) 驗證認證（若需要）
  const accessToken = extractAccessToken(request)
  if (!accessToken) {
    return errorResponse('Missing or invalid Authorization header', 401)
  }

  // 3) 驗證輸入參數
  const searchParams = Object.fromEntries(request.nextUrl.searchParams)
  const parsed = QuerySchema.safeParse(searchParams)
  if (!parsed.success) {
    return errorResponse(
      'Invalid query parameters',
      400,
      z.prettifyError(parsed.error)
    )
  }

  // 4) 呼叫商業邏輯，格式化回應
  try {
    const result = await someLibFunction(accessToken, parsed.data)
    return NextResponse.json(result)
  } catch (error) {
    return handleApiError(error)
  }
}
```

### 2.3 Request 參數驗證

- **所有外部輸入必須用 Zod 驗證**，包含 query parameters 和 request body。
- Query parameters 使用 `Object.fromEntries(request.nextUrl.searchParams)` 轉為物件後交給 Zod。
- 數值型 query parameter 使用 `z.coerce.number()` 自動從字串轉換。
- 用 `safeParse` 而非 `parse`，手動處理錯誤以回傳統一格式。

```typescript
// 正確 — safeParse + 手動錯誤回應
const parsed = QuerySchema.safeParse(input)
if (!parsed.success) {
  return errorResponse(
    'Invalid query parameters',
    400,
    z.prettifyError(parsed.error)
  )
}

// 避免 — parse 會拋出 ZodError，需要額外 catch
const data = QuerySchema.parse(input)
```

### 2.4 Response 格式

**成功回應：**

直接回傳 JSON，結構自由但保持一致性。例如列表型端點統一包含 `total` 欄位：

```json
{
  "artists": [...],
  "total": 20
}
```

**錯誤回應：**

使用 `lib/api-utils.ts` 的 `errorResponse()` 確保統一格式：

```json
{
  "error": "人類可讀的錯誤描述",
  "details": "選填的額外除錯資訊"
}
```

### 2.5 HTTP Status Code 使用規則

| Status Code | 使用時機                                              |
| ----------- | ----------------------------------------------------- |
| **200**     | 成功回傳資料                                          |
| **302**     | OAuth redirect（login、callback）                     |
| **400**     | 輸入驗證失敗（Zod error）、業務規則違反（如超過上限） |
| **401**     | 缺少 Authorization header、token 過期或無效           |
| **429**     | 上游 API rate limit                                   |
| **500**     | 非預期的伺服器錯誤                                    |

不使用 **404** 於 API route（Next.js 自動處理不存在的 route）。不使用 **403**（目前無權限分級）。

---

## 3. TypeScript 規範

### 3.1 Strict Mode

專案啟用 TypeScript strict mode，`tsconfig.json` 中 `"strict": true`。所有程式碼必須在 strict mode 下無錯誤。

### 3.2 型別定義慣例

**使用 `interface` 定義物件結構，`type` 用於聯合型別和工具型別：**

```typescript
// 物件結構 → interface
interface Artist {
  id: string
  name: string
}

// 聯合型別 → type
type TimeRange = 'short_term' | 'medium_term' | 'long_term'

// 從 Zod 推導 → type
type TokenResponse = z.infer<typeof TokenResponseSchema>
```

**命名規則：**

| 類型                   | 命名慣例                         | 範例                                  |
| ---------------------- | -------------------------------- | ------------------------------------- |
| App domain interface   | PascalCase                       | `Artist`, `MusicTaste`, `MatchResult` |
| Spotify API interface  | `Spotify` prefix                 | `SpotifyArtist`, `SpotifyTrack`       |
| API response interface | `Api` prefix + `Response` suffix | `ApiErrorResponse`                    |
| Zod schema             | PascalCase + `Schema` suffix     | `QuerySchema`, `MusicTasteSchema`     |

### 3.3 禁止 `any`

- 禁止使用 `any`。對於不確定的外部資料，使用 `unknown` 搭配 Zod 驗證或 type guard。
- `catch` 子句的 `error` 參數型別為 `unknown`，使用 `instanceof Error` 檢查後再存取屬性。

```typescript
// 正確
export function handleApiError(error: unknown): NextResponse<ApiErrorResponse> {
  if (error instanceof Error) {
    // 可安全存取 error.message
  }
}

// 禁止
function handle(error: any) {
  console.log(error.message) // 不安全
}
```

### 3.4 Zod 與 TypeScript 搭配

- App domain 型別定義在 `lib/spotify/types.ts`，以 `interface` 手寫（作為單一事實來源）。
- Zod schema 用於**執行期驗證**外部輸入（API query params、Base64 反序列化資料、Spotify token response）。
- 不從 Zod schema 推導所有型別——僅在 schema 是唯一來源時使用 `z.infer<>`（如 `TokenResponse`）。

---

## 4. 認證與安全規範

### 4.1 Token 處理

- OAuth 流程中的暫時性秘密（`code_verifier`、`state`）**必須存於 HttpOnly Cookie**，不使用 localStorage。
- Cookie 設定：`httpOnly: true`、`sameSite: "lax"`、`secure: true`（production）、`maxAge: 600`（10 分鐘）。
- 使用者的 `access_token` 存於前端 localStorage（由前端管理）。後端 Spotify proxy 端點透過 `Authorization: Bearer <token>` header 接收 token。

### 4.2 環境變數管理

- 敏感設定透過 `.env.local` 管理，**絕不 commit 至 Git**。
- `.env.example` 列出所有必要的環境變數及說明，**必須 commit**。
- 存取環境變數時進行非空驗證，缺失時拋出明確錯誤：

```typescript
// 正確 — 明確的錯誤訊息
function getClientId(): string {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  if (!clientId) {
    throw new Error('SPOTIFY_CLIENT_ID environment variable is not set')
  }
  return clientId
}

// 避免 — 靜默 fallback 到空字串
const clientId = process.env.SPOTIFY_CLIENT_ID ?? ''
```

- `NEXT_PUBLIC_` prefix 的變數會暴露給前端，只放非敏感值（如 App URL）。

### 4.3 輸入驗證

- **所有來自外部的資料都必須驗證**：HTTP request params、Spotify API response（關鍵欄位）、Base64 反序列化資料。
- 統一使用 Zod v4（import path: `"zod/v4"`）。
- 驗證失敗時回傳 400 + 結構化錯誤訊息，不洩漏內部實作細節。

### 4.4 敏感資訊

- 不在程式碼中硬編碼任何 secret、token、API key。
- 不在 error response 中洩漏 stack trace 或內部路徑。
- 生產環境的 log 中不輸出 access token（`console.error` 只記錄錯誤本身）。

---

## 5. Spotify API 整合規範

### 5.1 API Client 架構

所有 Spotify API 呼叫透過 `lib/spotify/client.ts` 的封裝函式，不在 Route Handler 中直接 `fetch`。

```typescript
// 正確 — 透過 client 封裝
import { fetchTopArtists } from "@/lib/spotify/client";
const artists = await fetchTopArtists(accessToken, timeRange, limit);

// 禁止 — 在 Route Handler 中直接呼叫 Spotify API
const res = await fetch("https://api.spotify.com/v1/me/top/artists", { ... });
```

**Client 函式命名慣例：** `fetch` prefix + 資源名稱（`fetchUserProfile`、`fetchTopArtists`、`fetchTopTracks`、`fetchAudioFeatures`）。

### 5.2 Rate Limiting 處理

- Spotify API 回傳 429 時，client 會拋出包含 status code 的 Error。
- `handleApiError()` 辨識 429 並回傳對應的 error response。
- 目前不實作自動重試。若未來需要，應在 `lib/spotify/client.ts` 的 `spotifyFetch` 中加入，而非在各 Route Handler 中分散處理。

### 5.3 錯誤處理

Spotify API client 的錯誤格式為：`Spotify API error ({statusCode}): {responseBody}`

- 此格式由 `spotifyFetch` 統一產生。
- `lib/api-utils.ts` 的 `handleApiError` 透過正則表達式解析 status code，進行分類處理。
- 新增 Spotify API 呼叫時，必須使用 `spotifyFetch` 確保錯誤格式一致。

### 5.4 資料轉換

Spotify API 回傳的原始資料（`SpotifyArtist` 等）在 `lib/analysis/taste.ts` 中轉換為 App domain 型別（`Artist` 等）。

- 轉換函式以 `map` prefix 命名：`mapArtist`、`mapTrack`。
- Route Handler 中的簡單欄位篩選（如只取 `id`、`name`）可直接在 handler 中做 inline mapping。
- 複雜轉換邏輯（聚合、計算）必須放在 `lib/` 中。

---

## 6. 錯誤處理規範

### 6.1 三層錯誤處理策略

```
Layer 1: 輸入驗證（Route Handler）
  → Zod safeParse 失敗 → 立即回傳 400

Layer 2: 商業邏輯（lib/ 函式）
  → 拋出 Error（含有意義的 message）

Layer 3: HTTP 回應轉換（Route Handler 的 catch）
  → handleApiError(error) 統一轉換為 JSON response
```

### 6.2 統一的錯誤處理模式

每個需要呼叫外部服務的 Route Handler 都使用 try-catch + `handleApiError`：

```typescript
try {
  const result = await externalCall(accessToken)
  return NextResponse.json(result)
} catch (error) {
  return handleApiError(error)
}
```

不要在 Route Handler 中做細粒度的錯誤分類——交給 `handleApiError` 統一處理。

### 6.3 lib/ 模組的錯誤慣例

- `lib/` 模組中遇到錯誤直接 `throw new Error()`，搭配描述性的 message。
- 不在 `lib/` 中建立自訂 Error class（保持簡單），透過 error message 的格式傳遞結構化資訊。
- 回傳 `null` 而非拋出錯誤的情境：資料解析/反序列化失敗（如 `decodeTasteFromShare` 回傳 `null`）。

### 6.4 不要吞掉錯誤

```typescript
// 禁止 — 靜默吞掉錯誤
try {
  await riskyOperation()
} catch {
  // 什麼都不做
}

// 正確 — 至少 log
try {
  await riskyOperation()
} catch (error) {
  console.error('Operation failed:', error)
  return handleApiError(error)
}
```

---

## 7. 程式碼風格

### 7.1 命名慣例

| 類型             | 風格                 | 範例                                 |
| ---------------- | -------------------- | ------------------------------------ |
| 函式             | camelCase            | `fetchTopArtists`, `calcGenresScore` |
| 常數             | SCREAMING_SNAKE_CASE | `SPOTIFY_API_BASE`, `GENRE_WEIGHT`   |
| 型別 / Interface | PascalCase           | `MusicTaste`, `AudioProfile`         |
| 變數             | camelCase            | `accessToken`, `codeVerifier`        |
| Boolean 變數     | `is` / `has` prefix  | `isTokenExpired`                     |

### 7.2 Early Return

使用 early return 減少巢狀，先處理異常情況：

```typescript
// 正確
export async function GET(request: NextRequest) {
  const accessToken = extractAccessToken(request)
  if (!accessToken) {
    return errorResponse('Missing or invalid Authorization header', 401)
  }

  // 正常邏輯繼續...
}

// 避免
export async function GET(request: NextRequest) {
  const accessToken = extractAccessToken(request)
  if (accessToken) {
    // 大量縮排的正常邏輯...
  } else {
    return errorResponse('Missing or invalid Authorization header', 401)
  }
}
```

### 7.3 避免深層巢狀

- 最多 2 層巢狀。超過時提取為獨立函式。
- 善用 early return、`Array.map/filter/reduce` 取代巢狀的 for 迴圈和 if。

### 7.4 單一職責

- 每個函式只做一件事。轉換函式不做驗證、驗證函式不做轉換。
- Route Handler 是「膠水層」——組合驗證、商業邏輯、回應格式化，本身不實作邏輯。

### 7.5 Import 順序

```typescript
// 1. Node.js / 框架
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// 2. 第三方套件
import { z } from 'zod/v4'

// 3. 專案內部模組（使用 @/ alias）
import { fetchTopArtists } from '@/lib/spotify/client'
import {
  extractAccessToken,
  errorResponse,
  handleApiError,
} from '@/lib/api-utils'

// 4. 型別 import（使用 import type）
import type { TimeRange } from '@/lib/spotify/types'
```

- 型別 import 使用 `import type` 語法，確保 tree-shaking 正確。

---

## 8. 測試規範

### 8.1 測試檔案放置

採用 colocation 原則，測試檔案與被測試模組放在一起：

```
lib/
  analysis/
    similarity.ts
    similarity.test.ts      ← 與模組相鄰
    taste.ts
    taste.test.ts
  spotify/
    auth.ts
    auth.test.ts
```

Route Handler 的整合測試放在獨立目錄：

```
__tests__/
  api/
    auth.test.ts
    spotify.test.ts
```

### 8.2 命名慣例

- 測試檔案：`{模組名稱}.test.ts`
- `describe` 區塊以函式或模組命名
- `it` / `test` 描述行為，不描述實作

```typescript
describe("calcGenresScore", () => {
  it("returns 100 when both users have identical genres", () => { ... });
  it("returns 0 when users have no genres in common", () => { ... });
});
```

### 8.3 測試策略

- **整合測試優先**，測試使用者行為而非內部實作細節。
- `lib/` 中的純函式（演算法、轉換）適合單元測試。
- Route Handler 使用整合測試，發送真實 HTTP request 驗證完整流程。
- 不 mock Spotify API client 的內部實作，mock 外部 HTTP 呼叫（`fetch`）。

### 8.4 測試覆蓋率

優先確保以下模組有測試覆蓋：

| 優先級 | 模組                         | 原因                          |
| ------ | ---------------------------- | ----------------------------- |
| 高     | `lib/analysis/similarity.ts` | 核心演算法，邊界條件多        |
| 高     | `lib/analysis/taste.ts`      | 資料轉換邏輯                  |
| 高     | `lib/analysis/share.ts`      | 序列化/反序列化需確保雙向一致 |
| 中     | `lib/spotify/auth.ts`        | PKCE 流程的正確性             |
| 中     | `app/api/` Route Handlers    | 整合測試確保端對端正確        |
| 低     | `lib/storage/index.ts`       | 薄封裝，邏輯簡單              |
