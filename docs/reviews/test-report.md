# Music Match 測試報告

> 日期：2026-03-12 | 測試工具：Vitest 4.0 + Testing Library

---

## 測試摘要

| 項目            | 結果                |
| --------------- | ------------------- |
| 單元測試        | 62 通過 / 0 失敗    |
| TypeScript 編譯 | 通過（零錯誤）      |
| ESLint 檢查     | 4 errors, 1 warning |
| Build           | 成功                |
| 安全性檢查      | 通過（含注意事項）  |

---

## 一、單元測試結果

### 品味相似度演算法 (`lib/analysis/similarity.ts`) — 26 tests

- **calcGenresScore**: 6 tests
  - 完全相同、完全不同、空陣列、部分重疊、重複 genre 等邊界情況
- **calcArtistsScore**: 4 tests
  - 完全相同、完全不同、空陣列、部分重疊
- **calcAudioScore**: 3 tests
  - 完全相同（100 分）、最大差異（0 分）、部分差異
- **getCommonArtists / getCommonGenres**: 5 tests
  - 共同元素提取、空陣列、無交集
- **computeMatch**: 3 tests
  - 整體分數加權計算、完全不同品味（0 分）、timestamp 有效性
- **getScoreLabel**: 5 tests
  - 各分數區間的標籤對應

### 品味分析邏輯 (`lib/analysis/taste.ts`) — 14 tests

- **mapArtist**: 2 tests — Spotify Artist 轉換、無圖片處理
- **mapTrack**: 3 tests — 基本轉換、多藝人、null preview_url
- **aggregateGenres**: 4 tests — 空陣列、無 genre 藝人、頻率排序、單一 genre
- **computeAudioProfile**: 4 tests — 全 null、空陣列、平均值計算、混合 null 過濾
- **buildMusicTaste**: 1 test — 完整物件組裝驗證

### 分享功能 (`lib/analysis/share.ts`) — 7 tests

- **encodeTasteForShare / decodeTasteFromShare**: 5 tests
  - Base64 roundtrip、無效 base64、無效 JSON、無效 schema（Zod 驗證）、Unicode 處理
- **buildShareUrl**: 2 tests — URL 格式、data 參數可解碼

### API 工具函式 (`lib/api-utils.ts`) — 11 tests

- **extractAccessToken**: 4 tests — 正常 Bearer token、無 header、非 Bearer scheme、空 token
- **errorResponse**: 2 tests — 狀態碼、details 欄位
- **handleApiError**: 5 tests — Spotify 401/429/403 錯誤解析、非 Spotify 錯誤、非 Error 值

### UI 元件 (`components/ui/`) — 4 tests

- **Button**: 3 tests — 渲染文字、variant 屬性、disabled 狀態
- **Card**: 1 test — children 渲染

---

## 二、程式碼品質檢查

### TypeScript 編譯 (`tsc --noEmit`)

通過，零錯誤。Strict mode 啟用，型別安全。

### ESLint 檢查

發現 5 個問題（4 errors, 1 warning）：

| 檔案                            | 問題                             | 嚴重性  |
| ------------------------------- | -------------------------------- | ------- |
| `app/auth/callback/page.tsx:41` | 在 useEffect 中同步呼叫 setState | Error   |
| `app/auth/callback/page.tsx:94` | 使用 `<a>` 而非 `<Link>` 導航    | Error   |
| `app/match/page.tsx:34`         | 在 useEffect 中同步呼叫 setState | Error   |
| `hooks/useSpotifyAuth.ts:19`    | 在 useEffect 中同步呼叫 setState | Error   |
| `app/page.tsx:3`                | 未使用的 import `Share2`         | Warning |

**建議修復**：

1. useEffect 中的 setState 問題可透過使用 `useSyncExternalStore` 或將初始化邏輯移至元件外部解決
2. `<a>` 應改用 Next.js 的 `<Link>` 元件
3. 移除未使用的 `Share2` import

### Build 測試

`pnpm build` 成功完成。所有頁面（靜態 + 動態）皆正確生成。

---

## 三、安全性檢查

### 環境變數與秘密

- `.env.local` 已在 `.gitignore` 中排除
- `.env.example` 僅包含佔位值，安全
- 未發現硬編碼的 API key 或 secret
- PKCE 流程不需要 `SPOTIFY_CLIENT_SECRET`（前端安全設計）

### OAuth 流程

- 使用 PKCE（S256）方式，符合安全最佳實踐
- State 參數用於 CSRF 防護
- Code verifier 存於 httpOnly cookie
- Cookie 在 production 環境設定 `secure: true`
- Token 交換後清除暫存 cookie

**注意事項**：

- `access_token` 通過 URL 參數從 API callback 傳至前端 `/auth/callback` 頁面。雖然這是 SPA OAuth 的常見做法，但 token 可能出現在瀏覽器歷史紀錄中。建議使用 `router.replace` 清除 URL（已實作於 line 79）

### API 端點驗證

- 所有 Spotify API 端點都透過 `extractAccessToken` 驗證 Bearer token
- 查詢參數使用 Zod schema 驗證（例如 `top-artists` 的 `time_range` 和 `limit`）
- 錯誤回應統一格式化，不洩漏內部實作細節

### XSS 防護

- 未使用不安全的原始 HTML 注入方式
- 所有使用者輸入透過 React JSX 自動跳脫
- 分享功能的 Base64 資料透過 Zod schema 嚴格驗證後才使用

---

## 四、測試覆蓋範圍

### 已涵蓋

- 核心演算法：品味相似度計算（genres、artists、audio profile）
- 資料轉換：Spotify API 回應 -> 域模型
- 分享功能：序列化/反序列化/URL 建構
- API 工具：token 提取、錯誤處理
- UI 元件：基本渲染與互動

### 未涵蓋（建議未來補充）

- Spotify OAuth PKCE 加密函式（`generateCodeVerifier`, `generateCodeChallenge`）的單元測試
- Hooks（`useSpotifyAuth`, `useMusicTaste`）的整合測試
- API Route Handlers 的端對端測試
- localStorage 封裝的測試（需 jsdom 模擬）
- 配對結果頁面的元件測試

---

## 五、結論

專案整體品質良好，核心演算法測試覆蓋充分，安全性設計合理。主要待修復的是 ESLint 報告的 4 個 `setState-in-effect` 錯誤和 1 個未使用 import warning。Build 和 TypeScript 編譯皆無問題。
