# MusicMatch 前端技術規範

> 版本：1.1.0 | 日期：2026-03-13

---

## 1. 技術棧與環境

### 核心框架

| 技術         | 版本   | 用途                    |
| ------------ | ------ | ----------------------- |
| Next.js      | 16.1.6 | App Router 全端框架     |
| React        | 19.2.3 | UI 函式庫               |
| TypeScript   | ^5     | 靜態型別（strict mode） |
| Tailwind CSS | v4     | 原子化樣式系統          |

### 第三方套件

| 套件           | 版本     | 用途                                                 |
| -------------- | -------- | ---------------------------------------------------- |
| `recharts`     | ^3.8.0   | 雷達圖（Radar Chart）繪製                            |
| `html2canvas`  | ^1.4.1   | 客戶端截圖生成分享圖片                               |
| `lucide-react` | ^0.577.0 | 圖示庫（Music, Share2, Copy, GitCompare 等）         |
| `swr`          | ^2.4.1   | 資料請求快取（已安裝，目前未使用）                   |
| `zod`          | ^4.3.6   | 執行期資料驗證（API query params、分享資料反序列化） |

### 開發工具

| 套件                        | 版本    | 用途                                                   |
| --------------------------- | ------- | ------------------------------------------------------ |
| `vitest`                    | ^4.0.18 | 單元測試/整合測試框架                                  |
| `@testing-library/react`    | ^16.3.2 | React 元件測試                                         |
| `@testing-library/jest-dom` | ^6.9.1  | DOM 斷言擴充                                           |
| `jsdom`                     | ^28.1.0 | 瀏覽器環境模擬                                         |
| `@vitejs/plugin-react`      | ^5.1.4  | Vitest React 支援                                      |
| `eslint`                    | ^9      | 程式碼品質檢查                                         |
| `eslint-config-next`        | 16.1.6  | Next.js ESLint 規則（含 core-web-vitals + typescript） |
| `eslint-config-prettier`    | ^10     | 關閉與 Prettier 衝突的 ESLint 規則                     |
| `prettier`                  | ^3      | 程式碼格式化                                           |
| `husky`                     | ^9      | Git hooks 管理                                         |
| `lint-staged`               | ^16     | Pre-commit 僅檢查暫存檔案                              |

### TypeScript 配置重點

- `strict: true` — 啟用所有嚴格檢查
- `moduleResolution: "bundler"` — 搭配 Next.js bundler
- Path alias：`@/*` 映射至專案根目錄
- JSX：`react-jsx` transform

### 開發/建構/部署指令

```bash
pnpm dev          # 啟動開發伺服器
pnpm build        # 生產環境建構
pnpm start        # 啟動生產伺服器
pnpm lint         # ESLint 檢查
pnpm format       # Prettier 格式化全部檔案
pnpm format:check # 檢查格式是否一致（CI 用）
```

### Git Hooks

- **Pre-commit**（Husky + lint-staged）：`pnpm exec lint-staged`
  - `*.{ts,tsx}` → `eslint --fix` → `prettier --write`
  - `*.{json,css,md}` → `prettier --write`

### 環境變數

```bash
SPOTIFY_CLIENT_ID=<your_client_id>       # 僅伺服器端使用
NEXT_PUBLIC_APP_URL=http://localhost:3000 # 客戶端與伺服器端共用
```

> PKCE 流程不需要 `SPOTIFY_CLIENT_SECRET`。

---

## 2. 專案結構

```
music-match/
├── app/                          # Next.js App Router 路由與頁面
│   ├── layout.tsx                # 根 Layout（字型載入、metadata）
│   ├── page.tsx                  # Landing Page（首頁）
│   ├── globals.css               # 全域樣式（Tailwind v4 @theme、動畫）
│   ├── auth/
│   │   └── callback/
│   │       └── page.tsx          # OAuth callback 處理（分析 + 導向）
│   ├── dashboard/
│   │   └── page.tsx              # 個人音樂檔案頁
│   ├── match/
│   │   └── page.tsx              # 品味比較結果頁
│   └── api/                      # Route Handlers（伺服器端）
│       ├── auth/
│       │   ├── login/route.ts    # PKCE 授權流程啟動
│       │   ├── callback/route.ts # Token 交換
│       │   └── logout/route.ts   # 登出
│       └── spotify/
│           ├── profile/route.ts      # 使用者資料代理
│           ├── top-artists/route.ts  # Top Artists 代理
│           └── top-tracks/route.ts   # Top Tracks 代理
├── components/                   # React 元件
│   ├── ui/                       # 通用 UI 元件
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Avatar.tsx
│   │   ├── NavBar.tsx
│   │   └── ErrorFallback.tsx     # ErrorBoundary class component
│   ├── auth/
│   │   ├── SpotifyLoginButton.tsx # Spotify 登入按鈕
│   │   ├── DemoSelector.tsx      # Demo 角色選擇器
│   │   └── AuthGuard.tsx         # Client-side 路由保護
│   ├── dashboard/
│   │   ├── TopArtistsList.tsx     # 藝人排行榜
│   │   ├── GenreCloud.tsx         # Genre 標籤雲 + 長條圖
│   │   └── TasteChart.tsx         # 聆聽風格雷達圖（四維度）
│   └── match/
│       ├── MatchScoreCard.tsx     # 相似度分數（圓環動畫 + 計數動畫）
│       ├── BreakdownChart.tsx     # 分數細項長條圖
│       ├── CommonArtists.tsx      # 共同藝人/類型展示
│       └── ShareableCard.tsx     # html2canvas 分享圖片卡片
├── hooks/                        # Custom Hooks
│   ├── useSpotifyAuth.ts         # 認證狀態管理（含 Demo 模式）
│   └── useMusicTaste.ts          # 音樂品味分析 + 快取
├── lib/                          # 工具函式與業務邏輯
│   ├── spotify/
│   │   ├── types.ts              # Spotify API + App domain 型別定義
│   │   ├── auth.ts               # PKCE 工具（code_verifier, challenge, token exchange）
│   │   └── client.ts             # Spotify API 呼叫封裝
│   ├── analysis/
│   │   ├── taste.ts              # MusicTaste 建構（資料轉換、Genre 聚合、Audio Profile 計算）
│   │   ├── similarity.ts         # 相似度演算法（Genres, Artists, Audio 加權計算）
│   │   └── share.ts              # Base64 序列化/反序列化 + Zod 驗證
│   ├── demo/
│   │   └── data.ts               # 6 組 Demo 角色預設資料（profile + taste）
│   ├── storage/
│   │   └── index.ts              # localStorage 型別安全封裝（含 Demo 模式旗標）
│   └── api-utils.ts              # Route Handler 工具（錯誤回應、token 擷取）
├── public/                       # 靜態資源
├── docs/                         # 文件
├── next.config.ts                # Next.js 設定（圖片 remote patterns）
├── postcss.config.mjs            # PostCSS 設定（Tailwind v4 plugin）
├── eslint.config.mjs             # ESLint flat config
├── tsconfig.json                 # TypeScript 設定
└── package.json
```

### 檔案命名慣例

| 類型     | 命名規則                     | 範例                          |
| -------- | ---------------------------- | ----------------------------- |
| 元件     | `PascalCase.tsx`             | `TopArtistsList.tsx`          |
| Hooks    | `camelCase.ts`（`use` 前綴） | `useSpotifyAuth.ts`           |
| 工具函式 | `camelCase.ts`               | `similarity.ts`               |
| 路由頁面 | `page.tsx`（Next.js 約定）   | `app/dashboard/page.tsx`      |
| API 路由 | `route.ts`（Next.js 約定）   | `app/api/auth/login/route.ts` |
| 型別定義 | `types.ts`                   | `lib/spotify/types.ts`        |

---

## 3. 路由與頁面

### App Router 路由結構

| 路由             | 頁面檔案                     | 用途                      | 渲染策略                    |
| ---------------- | ---------------------------- | ------------------------- | --------------------------- |
| `/`              | `app/page.tsx`               | Landing Page              | Client Component            |
| `/auth/callback` | `app/auth/callback/page.tsx` | OAuth callback + 分析流程 | Client Component (Suspense) |
| `/dashboard`     | `app/dashboard/page.tsx`     | 個人音樂檔案              | Client Component            |
| `/match`         | `app/match/page.tsx`         | 品味比較結果              | Client Component (Suspense) |

### 頁面詳述

#### `/` — Landing Page

- **用途**：產品介紹，引導使用者登入或體驗 Demo
- **資料來源**：無（靜態內容）
- **主要區塊**：Hero Section、How It Works（三步驟）、Preview Section（模擬比較結果）、Footer CTA
- **關鍵元件**：`NavBar`, `SpotifyLoginButton`, `DemoSelector`
- **Demo 入口**：Hero 與 Footer CTA 下方各有一個 `DemoSelector`，點擊「沒有 Spotify？體驗 Demo」展開 2×3 角色選擇格

#### `/auth/callback` — OAuth Callback

- **用途**：接收 access_token，執行分析流程，完成後導向 Dashboard
- **資料來源**：URL search params（`access_token`, `expires_in`）
- **行為**：
  1. 從 URL 取得 token
  2. 呼叫 `fetchUserProfile` → `fetchTopArtists` → `fetchTopTracks`
  3. 呼叫 `buildMusicTaste(userId, artists, tracks)` 建構分析結果（不再需要 Audio Features API）
  4. 存入 localStorage → `router.replace("/dashboard")`
- **載入 UI**：音符彈跳動畫 + 漸層進度條 + 輪播文字提示
- **使用 `Suspense`**：因為使用 `useSearchParams()`

#### `/dashboard` — 個人音樂檔案

- **用途**：展示使用者的音樂品味分析結果
- **資料來源**：localStorage（`MusicTaste`）+ 即時 Spotify API 重新分析
- **認證守衛**：未登入時 `router.replace("/")`
- **ErrorBoundary**：`<ErrorBoundary fallbackMessage="載入儀表板時發生錯誤">` 包裹 `<main>`
- **主要區塊**：
  - Profile Header（大頭照 + 名稱 + Taste Persona 徽章 + 統計數據）
  - 時間範圍切換 Tab（4 週 / 6 個月 / 全部時間）— **Demo 模式下隱藏**
  - Top Artists 排行榜
  - Top Tracks 排行榜（無資料時顯示 fallback 提示文字）
  - Genre 分布（標籤雲 + 長條圖）
  - 聆聽風格雷達圖（四維度）
  - 分享區塊（產生比較連結）
- **Demo 模式行為**：
  - 時間範圍切換 Tab 隱藏（`!isDemo` 條件渲染）
  - `handleTimeRangeChange` 跳過 Spotify API 呼叫
- **關鍵元件**：`NavBar`, `Card`, `Avatar`, `TopArtistsList`, `GenreCloud`, `TasteChart`, `Button`, `ErrorBoundary`
- **新增依賴**：`getTastePersona`（`lib/analysis/taste`）— 根據 AudioProfile 計算品味人格標籤

#### `/match` — 品味比較結果

- **用途**：呈現兩人的音樂品味比較視覺化報告
- **資料來源**：URL search params（`data=<base64>`）+ localStorage（`MusicTaste`）
- **行為**：
  1. 從 URL 解碼對方的 `MusicTaste`（Zod 驗證）
  2. 讀取本地的 `MusicTaste`
  3. 呼叫 `computeMatch` 計算相似度
- **ErrorBoundary**：`<ErrorBoundary fallbackMessage="載入比較結果時發生錯誤">` 包裹 `<main>`
- **主要區塊**：
  - Comparison Header（VS 對比頭像）
  - 相似度分數（圓環 + 計數動畫）
  - 分數細項（Genres / Artists / Audio Profile 長條圖）
  - 共同愛好（共同藝人 + 共同類型）
  - 風格雷達圖（雙人疊加）
  - 各自獨特品味（獨有的 Genre 標籤）
  - 分享結果圖片（`ShareableCard`）
  - 操作按鈕（分享連結、跟其他人比較）
- **關鍵元件**：`MatchScoreCard`, `BreakdownChart`, `CommonArtists`, `TasteChart`, `ShareableCard`, `ErrorBoundary`
- **使用 `Suspense`**：因為使用 `useSearchParams()`

### Layout 結構

**根 Layout**（`app/layout.tsx`）：

- 載入三組 Google Fonts：`Urbanist`（display）、`DM Sans`（sans）、`Outfit`（mono）
- 透過 `next/font/google` 最佳化載入，設定 CSS variable
- `<html lang="zh-Hant">`
- Metadata：
  - title `"MusicMatch - 探索你的音樂品味"`
  - `metadataBase` 設定為 `NEXT_PUBLIC_APP_URL`
  - OpenGraph：`locale: "zh_TW"`, `type: "website"`, `siteName: "MusicMatch"`
  - Twitter Card：`summary_large_image`

---

## 4. 元件架構

### 4.1 UI 元件（`components/ui/`）

#### Button

- **檔案**：`components/ui/Button.tsx`
- **用途**：通用按鈕元件，支援三種樣式變體
- **Props**：

```typescript
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  children: ReactNode
}
```

- **變體樣式**：
  - `primary`：漸層背景（violet → pink）、圓角全滿、hover 放大、active 縮小、neon shadow
  - `secondary`：透明背景、glow 邊框、hover 邊框加深 + 半透明背景
  - `ghost`：無背景、hover 時顯示半透明白色背景

#### Card

- **檔案**：`components/ui/Card.tsx`
- **用途**：通用卡片容器，支援標準與玻璃態
- **Props**：

```typescript
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'standard' | 'glass'
  children: ReactNode
}
```

- **變體樣式**：
  - `standard`：`bg-surface` 背景、glow 邊框、hover 時邊框加深 + neon shadow
  - `glass`：半透明背景 + `backdrop-blur-xl`、白色邊框

#### Avatar

- **檔案**：`components/ui/Avatar.tsx`
- **用途**：使用者大頭照，支援三種尺寸，無圖片時顯示名字首字母
- **Props**：

```typescript
interface AvatarProps {
  src: string | null
  alt: string
  size?: 'sm' | 'md' | 'lg' // 40px / 56px / 80px
  className?: string
}
```

- **實作**：有圖片時使用 `next/image`（自動最佳化），無圖片時顯示 fallback（首字母 + violet 背景）

#### NavBar

- **檔案**：`components/ui/NavBar.tsx`
- **用途**：頂部導航列，根據認證狀態顯示不同操作
- **行為**：
  - 未登入：顯示「用 Spotify 登入」按鈕
  - 已登入：顯示「我的檔案」連結 + 「登出」按鈕
  - **Demo 模式**：已登入狀態下額外顯示 amber「Demo Mode」徽章
- **依賴**：`useSpotifyAuth` hook（使用 `isDemo` 狀態）
- **樣式**：`sticky top-0 z-50`、半透明模糊背景、高度 `h-16`

### 4.2 業務元件

#### SpotifyLoginButton

- **檔案**：`components/auth/SpotifyLoginButton.tsx`
- **用途**：帶有 Spotify 圖示的 CTA 登入按鈕
- **Props**：`{ className?: string }`
- **行為**：點擊後導向 `/api/auth/login` 啟動 OAuth 流程
- **樣式**：包裹 `Button` (primary) + `animate-glow` 光暈脈動 + Spotify SVG 圖示

#### AuthGuard

- **檔案**：`components/auth/AuthGuard.tsx`
- **用途**：Client-side 路由保護，未認證使用者導向首頁
- **Props**：`{ children: ReactNode }`
- **行為**：
  - `useSpotifyAuth` 載入中：顯示旋轉載入動畫
  - 未認證：`router.push('/')` 導向首頁，回傳 `null`
  - 已認證：渲染 `children`

#### DemoSelector

- **檔案**：`components/auth/DemoSelector.tsx`
- **用途**：提供無 Spotify 帳號的使用者選擇 Demo 角色體驗完整功能
- **Props**：無
- **行為**：
  - 初始狀態：顯示「沒有 Spotify？體驗 Demo」文字連結
  - 點擊展開：2×3 Grid（`grid-cols-2 sm:grid-cols-3`）展示 6 組 Demo 角色卡片
  - 選擇角色後：呼叫 `setDemoMode(true)` → `setUserProfile()` → `setMusicTaste()` → `router.push('/dashboard')`
- **資料來源**：`DEMO_CHARACTERS`（`lib/demo/data.ts`）
- **角色列表**：Rock Soul, Party Mode, Pop Star, 華語流行樂迷, K-Pop 狂粉, 聽團仔

#### ErrorBoundary

- **檔案**：`components/ui/ErrorFallback.tsx`
- **用途**：React class component Error Boundary，捕捉子樹渲染錯誤
- **Props**：

```typescript
interface ErrorBoundaryProps {
  children: ReactNode
  fallbackMessage?: string // 預設 "發生了未預期的錯誤"
}
```

- **實作**：
  - 使用 `getDerivedStateFromError` 捕捉錯誤
  - `componentDidCatch` 輸出 console.error
  - 錯誤狀態下顯示：自訂訊息 + 錯誤詳情 + 「重新載入」按鈕
- **使用位置**：Dashboard `<main>`, Match `<main>`

#### ShareableCard

- **檔案**：`components/match/ShareableCard.tsx`
- **用途**：生成可下載的比較結果 PNG 圖片
- **Props**：

```typescript
interface ShareableCardProps {
  result: MatchResult
}
```

- **實作**：
  - 正方形 `aspect-square` 卡片，內含品牌名、雙方頭像首字母、分數、趣味評語、共同藝人（前 3 位）、浮水印
  - 背景光暈：分數 >= 50 暖色（pink），< 50 冷色（cyan）
  - 「儲存結果圖片」按鈕使用 `html2canvas` 截圖並觸發下載
  - 下載檔名：`musicmatch-{nameA}-vs-{nameB}.png`
- **依賴**：`html2canvas`, `getScoreLabel`

#### TopArtistsList

- **檔案**：`components/dashboard/TopArtistsList.tsx`
- **用途**：展示 Top 10 藝人排行榜
- **Props**：

```typescript
interface TopArtistsListProps {
  artists: Artist[]
}
```

- **實作**：
  - 顯示前 10 名藝人
  - 每項包含：排名序號（font-mono）、藝人照片（`next/image` 或 fallback）、藝人名稱、前 3 個 genre 標籤
  - 列表項 hover 時照片放大、卡片邊框發光
  - 進場動畫延遲：每項 80ms

#### GenreCloud

- **檔案**：`components/dashboard/GenreCloud.tsx`
- **用途**：Genre 標籤雲 + 橫向長條圖
- **Props**：

```typescript
interface GenreCloudProps {
  genres: GenreScore[]
}
```

- **實作**：
  - 顯示前 10 個 genre
  - 上方：標籤雲（violet 背景徽章）
  - 下方：橫向長條圖（漸層填充，寬度根據 score/maxScore 比例計算）

#### TasteChart

- **檔案**：`components/dashboard/TasteChart.tsx`
- **用途**：Audio Profile 雷達圖，支援單人/雙人模式
- **Props**：

```typescript
interface TasteChartProps {
  profileA: AudioProfile
  profileB?: AudioProfile
  nameA?: string // 預設 "你"
  nameB?: string // 預設 "對方"
}
```

- **實作**：
  - 使用 Recharts `RadarChart` + `ResponsiveContainer`
  - 四個維度：流行度（popularity）、探索度（diversity）、主流性（mainstream）、新鮮度（freshness）
  - 使用者 A：`#8B5CF6`（violet），使用者 B：`#EC4899`（pink）
  - 透過 `dynamic import` + `ssr: false` 載入，避免 SSR 問題
- **依賴**：`recharts`

#### MatchScoreCard

- **檔案**：`components/match/MatchScoreCard.tsx`
- **用途**：相似度分數展示，含 SVG 圓環進度動畫 + 數字計數動畫
- **Props**：

```typescript
interface MatchScoreCardProps {
  score: number // 0-100
}
```

- **實作**：
  - SVG 圓環：`r=120`、漸層 stroke（violet → pink）、`stroke-dasharray` / `stroke-dashoffset` 動畫
  - 數字計數動畫：`requestAnimationFrame` + ease-out 緩動（1.5 秒）
  - 背景光暈：分數 >= 50 暖色（pink），< 50 冷色（cyan）
  - 底部顯示趣味評語（來自 `getScoreLabel`）

#### BreakdownChart

- **檔案**：`components/match/BreakdownChart.tsx`
- **用途**：分數細項三項長條圖
- **Props**：

```typescript
interface BreakdownChartProps {
  breakdown: {
    genres: number
    artists: number
    audioProfile: number
  }
}
```

- **實作**：
  - 三項分數：音樂類型（45%）、共同藝人（40%）、聆聽風格（15%）
  - 每項包含：標籤 + 權重、百分比數值、漸層長條圖
  - 長條進場動畫 `duration-1000`

#### CommonArtists

- **檔案**：`components/match/CommonArtists.tsx`
- **用途**：展示共同藝人與共同類型
- **Props**：

```typescript
interface CommonArtistsProps {
  artists: string[] // 共同藝人名稱陣列
  genres: string[] // 共同類型名稱陣列
}
```

- **實作**：
  - 共同藝人：圓角卡片 + Music 圖示 + 名稱
  - 共同類型：violet 標籤徽章
  - 兩者皆為空時顯示提示文字

### 4.3 元件依賴關係

```
NavBar ──→ Button, useSpotifyAuth (isDemo)
SpotifyLoginButton ──→ Button
DemoSelector ──→ Button, DEMO_CHARACTERS (lib/demo/data),
                  setDemoMode / setUserProfile / setMusicTaste (lib/storage)

LandingPage ──→ NavBar, SpotifyLoginButton, DemoSelector

DashboardPage ──→ NavBar, Card, Button, Avatar,
                   TopArtistsList, GenreCloud, TasteChart (dynamic),
                   ErrorBoundary, useSpotifyAuth (isDemo), useMusicTaste,
                   getTastePersona (lib/analysis/taste)

MatchPage ──→ NavBar, Card, Button, Avatar,
               MatchScoreCard, BreakdownChart, CommonArtists,
               TasteChart (dynamic), ShareableCard, ErrorBoundary

TasteChart ──→ recharts (Radar, RadarChart, PolarGrid, ...)
MatchScoreCard ──→ getScoreLabel (lib/analysis/similarity)
ShareableCard ──→ html2canvas, getScoreLabel (lib/analysis/similarity)
ErrorBoundary ──→ Button
```

---

## 5. 狀態管理

### Client State 策略

本專案是純前端應用，不使用全域狀態管理庫。狀態管理分為三層：

| 層級   | 工具           | 資料                                          |
| ------ | -------------- | --------------------------------------------- |
| 元件內 | `useState`     | UI 狀態（timeRange, copied, progress, error） |
| 跨元件 | Custom Hooks   | 認證狀態（含 Demo 模式）、音樂品味資料        |
| 持久化 | `localStorage` | UserProfile, MusicTaste, Demo Mode 旗標       |

### 資料流

#### Spotify OAuth 流程

```
使用者點擊「用 Spotify 登入」
  → window.location.href = "/api/auth/login"
  → Spotify OAuth → /api/auth/callback（Route Handler）
  → token exchange → redirect to /auth/callback?access_token=...&expires_in=...
  → CallbackContent 讀取 URL params
  → 依序呼叫 Spotify API（profile → artists → tracks）
  → buildMusicTaste(userId, artists, tracks) 建構分析結果
  → setUserProfile() / setMusicTaste() 存入 localStorage
  → router.replace("/dashboard")
  → DashboardPage 透過 useSpotifyAuth / useMusicTaste 讀取 localStorage
  → 渲染 UI
```

#### Demo 模式流程

```
使用者點擊「沒有 Spotify？體驗 Demo」→ 選擇 Demo 角色
  → setDemoMode(true)
  → setUserProfile(character.profile) 存入 localStorage
  → setMusicTaste(character.taste) 存入 localStorage
  → router.push("/dashboard")
  → useSpotifyAuth 偵測 isDemoMode() → 設定 isDemo: true
  → DashboardPage 讀取 localStorage 資料，隱藏時間範圍切換
  → NavBar 顯示「Demo Mode」amber 徽章
```

### localStorage 使用

| Key                       | 資料結構      | 用途                                                   |
| ------------------------- | ------------- | ------------------------------------------------------ |
| `musicmatch_user_profile` | `UserProfile` | 使用者基本資料 + access token + 過期時間               |
| `musicmatch_music_taste`  | `MusicTaste`  | 分析結果（top artists, tracks, genres, audio profile） |
| `musicmatch_demo_mode`    | `"true"`      | Demo 模式旗標（存在且值為 `"true"` 表示啟用）          |

```typescript
interface UserProfile {
  id: string
  displayName: string
  imageUrl: string | null
  accessToken: string
  tokenExpiresAt: number // Unix timestamp (ms)
}

interface MusicTaste {
  userId: string
  analyzedAt: number // Unix timestamp (ms)
  topArtists: Artist[] // 最多 20 筆
  topTracks: Track[] // 最多 20 筆
  topGenres: GenreScore[] // 從 artists genres 聚合排序
  audioProfile: AudioProfile // 四維度 0-1 計算值
}

interface AudioProfile {
  popularity: number // 平均藝人流行度
  diversity: number // Genre 多元性（unique genres / 20）
  mainstream: number // Top 5 藝人流行度平均
  freshness: number // 聽歌多元程度（unique artist ratio + diversity）
}
```

### Custom Hooks

#### `useSpotifyAuth`

- **回傳**：`{ user, isLoading, isAuthenticated, isDemo, login, logout, saveUser }`
- **行為**：
  - mount 時檢查 `isDemoMode()` 旗標，設定 `isDemo` 狀態
  - 從 localStorage 讀取 `UserProfile`
  - Demo 模式：直接載入 profile，跳過 token 過期檢查
  - 一般模式：檢查 token 是否過期，過期則自動清除
  - `login()` — 導向 `/api/auth/login`
  - `logout()` — 清除 localStorage（含 `DEMO_MODE` key）+ 導向首頁

#### `useMusicTaste`

- **回傳**：`{ taste, isAnalyzing, progress, loadingMessage, error, analyze }`
- **行為**：
  - 初始化時從 localStorage 讀取快取的 `MusicTaste`
  - `analyze(accessToken, userId, timeRange)` — 重新呼叫 Spotify API 分析
  - 分析過程中更新 progress（20 → 40 → 60 → 90 → 100）和 loadingMessage
  - 完成後自動存入 localStorage

---

## 6. API 串接

### 呼叫模式

前端**直接呼叫 Spotify API**，不透過 Route Handlers 代理。`lib/spotify/client.ts` 封裝了統一的 `spotifyFetch<T>()` 函式：

```typescript
async function spotifyFetch<T>(
  endpoint: string,
  accessToken: string
): Promise<T> {
  const response = await fetch(`https://api.spotify.com/v1${endpoint}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!response.ok) {
    throw new Error(
      `Spotify API error (${response.status}): ${await response.text()}`
    )
  }
  return response.json() as Promise<T>
}
```

### API 呼叫清單

| 函式                                       | Spotify Endpoint      | 用途               |
| ------------------------------------------ | --------------------- | ------------------ |
| `fetchUserProfile(token)`                  | `GET /me`             | 取得使用者基本資料 |
| `fetchTopArtists(token, timeRange, limit)` | `GET /me/top/artists` | 取得 Top Artists   |
| `fetchTopTracks(token, timeRange, limit)`  | `GET /me/top/tracks`  | 取得 Top Tracks    |

> **v1.1 變更**：不再呼叫 Spotify Audio Features API。`AudioProfile` 改為從藝人 popularity、genre 多元性和 track 聽歌模式推算，無需額外 API 端點。

### Route Handlers（伺服器端 API 代理）

Route Handlers 同時存在作為替代的 API 代理層，接受 `Authorization: Bearer <token>` header：

| 路由                       | 方法 | 用途                                                 |
| -------------------------- | ---- | ---------------------------------------------------- |
| `/api/auth/login`          | GET  | 產生 PKCE params、設定 cookies、導向 Spotify         |
| `/api/auth/callback`       | GET  | 驗證 state、交換 token、導向 `/auth/callback`        |
| `/api/auth/logout`         | POST | 預留的伺服器端登出端點                               |
| `/api/spotify/profile`     | GET  | Spotify profile 代理                                 |
| `/api/spotify/top-artists` | GET  | Top Artists 代理（支援 `time_range`, `limit` query） |
| `/api/spotify/top-tracks`  | GET  | Top Tracks 代理（支援 `time_range`, `limit` query）  |

### 錯誤處理策略

- **網路/API 錯誤**：`spotifyFetch` 拋出 `Error`，包含 HTTP status 和回應內容
- **Route Handler 錯誤**：`handleApiError()` 解析 Spotify error status code，回傳對應 HTTP 狀態碼
  - 401 → token 過期
  - 429 → 速率限制
  - 其他 → 500 Internal Server Error
- **Input 驗證**：Route Handlers 使用 Zod schema 驗證 query parameters
- **分享資料驗證**：`decodeTasteFromShare()` 使用 Zod `safeParse` 驗證 Base64 解碼後的資料

### Loading / Error 狀態管理

| 頁面          | Loading                                       | Error                                 |
| ------------- | --------------------------------------------- | ------------------------------------- |
| Auth Callback | 音符彈跳動畫 + 進度條 + 輪播文字              | 紅色錯誤訊息 + 回到首頁連結           |
| Dashboard     | 紫色旋轉圓圈（認證載入）/ 「正在分析...」文字 | ErrorBoundary fallback + 重新載入按鈕 |
| Match         | 紫色旋轉圓圈                                  | ErrorBoundary fallback / 紅色錯誤訊息 |

---

## 7. 樣式系統

### Tailwind CSS v4 配置

使用 `@theme inline` directive 在 `globals.css` 定義設計 token（非傳統 `tailwind.config.js`）：

```css
@import "tailwindcss";

/* 字型用 @theme（非 inline），讓 next/font hash 名稱正確匹配 */
@theme {
  --font-display: "Urbanist", sans-serif;
  --font-sans: "DM Sans", sans-serif;
  --font-mono: "Outfit", sans-serif;
}

/* 色彩、動畫等 build-time 不依賴 hash 的 token 用 @theme inline */
@theme inline {
  --color-base: #0F0F1A;
  --color-surface: #1A1A2E;
  --color-surface-hover: #252540;
  --color-overlay: #16162A;
  --color-border-glow: rgba(139, 92, 246, 0.2);
  --color-border-glow-hover: rgba(139, 92, 246, 0.4);

  --animate-float: float 6s ease-in-out infinite;
  --animate-glow: glow 2s ease-in-out infinite alternate;
  --animate-pulse-slow: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;

  @keyframes float { ... }
  @keyframes glow { ... }
}
```

### 設計 Token 對照表

#### 色彩

| Token             | 用途          | 色碼                      | Tailwind Class             |
| ----------------- | ------------- | ------------------------- | -------------------------- |
| base              | 頁面背景      | `#0F0F1A`                 | `bg-base`                  |
| surface           | 卡片背景      | `#1A1A2E`                 | `bg-surface`               |
| surface-hover     | 卡片 hover    | `#252540`                 | `bg-surface-hover`         |
| overlay           | 浮層背景      | `#16162A`                 | `bg-overlay`               |
| border-glow       | 邊框（預設）  | `rgba(139, 92, 246, 0.2)` | `border-border-glow`       |
| border-glow-hover | 邊框（hover） | `rgba(139, 92, 246, 0.4)` | `border-border-glow-hover` |

#### 主要漸層

| 漸層                 | 用途                 | Tailwind                                                                    |
| -------------------- | -------------------- | --------------------------------------------------------------------------- |
| Violet → Pink        | CTA 按鈕、標題、分數 | `bg-linear-to-br from-violet-500 to-pink-500`                               |
| Violet → Pink (text) | 漸層文字             | `bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent` |

#### 功能徽章

| 徽章          | 用途               | 樣式                                                                        |
| ------------- | ------------------ | --------------------------------------------------------------------------- |
| Demo Mode     | NavBar Demo 模式   | `bg-amber-500/15 text-amber-400 border-amber-500/25` 圓角小標               |
| Taste Persona | Dashboard 品味人格 | `bg-linear-to-br from-violet-500 to-pink-500 text-white` 圓角 + neon shadow |

#### 文字色

| 用途      | 色碼                  | Tailwind                              |
| --------- | --------------------- | ------------------------------------- |
| 主文字    | `#F8FAFC`             | `text-slate-50`                       |
| 次文字    | `#94A3B8`             | `text-slate-400`                      |
| 弱化文字  | `#64748B`             | `text-slate-500`                      |
| 連結/強調 | `#A78BFA` / `#8B5CF6` | `text-violet-400` / `text-violet-500` |

#### 字型

| 用途      | 字型                    | CSS Variable     | Tailwind       |
| --------- | ----------------------- | ---------------- | -------------- |
| 標題      | Urbanist (700, 800)     | `--font-display` | `font-display` |
| 內文      | DM Sans (400, 500, 600) | `--font-sans`    | `font-sans`    |
| 數據/分數 | Outfit (700)            | `--font-mono`    | `font-mono`    |

> **Tailwind v4 注意**：字型變數使用 `@theme`（非 `@theme inline`），以便 `next/font` 的 hash font-face 名稱能正確匹配。色彩和動畫等不依賴 build-time hash 的 token 則放在 `@theme inline`。

### 響應式斷點策略

遵循 Tailwind 預設斷點，採 **mobile-first** 設計：

| 斷點    | 前綴  | 最小寬度 | 用途                |
| ------- | ----- | -------- | ------------------- |
| Mobile  | 無    | 0px      | 基礎樣式            |
| Tablet  | `md:` | 768px    | 雙欄 Grid、字體放大 |
| Desktop | `lg:` | 1024px   | 頁面水平邊距加大    |

常用響應式模式：

```
字體：text-5xl md:text-7xl
邊距：px-4 md:px-8 lg:px-16
內距：p-6 md:p-8
Grid：grid-cols-1 md:grid-cols-3 / grid-cols-1 lg:grid-cols-2
```

### 深色主題

整個應用只有深色主題。背景色 `#0F0F1A` 在 `body` 層設定，不需要 `dark:` prefix。

---

## 8. 動畫規範

### 使用的動畫庫/技術

| 技術                                         | 用途                           |
| -------------------------------------------- | ------------------------------ |
| Tailwind CSS `animate-*`                     | 浮動、光暈、脈動等持續動畫     |
| CSS `transition-all`                         | hover/active 互動回饋          |
| `requestAnimationFrame`                      | 分數計數動畫（MatchScoreCard） |
| SVG `stroke-dasharray` / `stroke-dashoffset` | 圓環進度動畫                   |
| CSS `animationDelay`                         | 列表依次進場                   |

### 各頁面/元件動畫清單

| 動畫                            | 所在頁面/元件                         | 觸發方式       | 時長                      |
| ------------------------------- | ------------------------------------- | -------------- | ------------------------- |
| 浮動 (`animate-float`)          | Landing Page 浮動專輯                 | 持續播放       | 6s 循環                   |
| 光暈脈動 (`animate-glow`)       | SpotifyLoginButton                    | 持續播放       | 2s 交替                   |
| 慢速脈動 (`animate-pulse-slow`) | Match Page VS 文字                    | 持續播放       | 3s 循環                   |
| 旋轉載入 (`animate-spin`)       | Dashboard / Match 載入                | 條件顯示       | 預設                      |
| 彈跳 (`animate-bounce`)         | Auth Callback 音符                    | 持續播放       | 預設，每個延遲 200ms      |
| 脈動 (`animate-pulse`)          | Match Page Suspense fallback          | 條件顯示       | 預設                      |
| 分數計數                        | MatchScoreCard                        | 頁面載入       | 1.5s ease-out             |
| 圓環進度                        | MatchScoreCard                        | 與分數計數同步 | 1.5s                      |
| 進度條                          | Auth Callback                         | API 呼叫進度   | transition 500ms          |
| 長條圖展開                      | GenreCloud, BreakdownChart            | 頁面載入       | transition 700ms / 1000ms |
| hover 放大                      | Button (primary), TopArtistsList 照片 | hover          | 300ms                     |
| hover 縮放                      | Button (primary) active               | active         | 即時                      |
| 列表進場延遲                    | TopArtistsList                        | 頁面載入       | 每項 80ms 延遲            |

### `prefers-reduced-motion` 處理

在 `globals.css` 中全域處理：

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

此設定將所有 CSS 動畫和過渡效果實質上停用。`MatchScoreCard` 的 `requestAnimationFrame` 計數動畫目前未處理此偏好設定。

---

## 9. 無障礙（a11y）

### 目前實作

| 面向                   | 狀態     | 說明                                                                     |
| ---------------------- | -------- | ------------------------------------------------------------------------ |
| 語義化 HTML            | 部分     | 使用 `<nav>`, `<main>`, `<section>`, `<footer>`，但部分頁面缺少 `<main>` |
| 鍵盤導航               | 基礎     | 原生 `<button>` 和 `<a>` 元素可鍵盤操作                                  |
| ARIA 標籤              | 部分     | Avatar fallback 有 `aria-label`；其他元件較少                            |
| 色彩對比               | 符合     | 深色背景搭配淺色文字，主要文字符合 WCAG AA（`#F8FAFC` on `#0F0F1A`）     |
| prefers-reduced-motion | 全域 CSS | 見上節                                                                   |
| 圖表替代文字           | 未實作   | 雷達圖等視覺化內容缺少 screen reader 替代描述                            |
| 語言宣告               | 已設定   | `<html lang="zh-Hant">`                                                  |

### 建議改善

- 為 `TasteChart`（雷達圖）加上 `aria-label` 描述各維度數值
- 為 `MatchScoreCard` 的 SVG 加上 `role="img"` + `aria-label`
- 時間範圍 Tab 加上 `role="tablist"` / `role="tab"` / `aria-selected`
- 載入動畫加上 `role="status"` + `aria-live="polite"`

---

## 10. 效能考量

### 圖片最佳化

- 使用 `next/image` 元件載入 Spotify 藝人照片和大頭照
- `next.config.ts` 設定 `remotePatterns` 允許 `i.scdn.co`, `mosaic.scdn.co`, `*.spotifycdn.com`
- Avatar 元件設定固定 `width={80} height={80}` 避免 layout shift
- TopArtistsList 藝人照片設定 `width={56} height={56}`

### Code Splitting / Lazy Loading

- `TasteChart` 使用 `dynamic(() => import(...), { ssr: false })` 動態載入
  - 避免 Recharts 在 SSR 環境出錯
  - 減少首次載入 bundle 大小
- `MatchPage` 和 `AuthCallbackPage` 使用 `Suspense` 包裹 `useSearchParams()` 的元件

### Core Web Vitals 注意事項

| 指標 | 措施                                                      |
| ---- | --------------------------------------------------------- |
| LCP  | 字型透過 `next/font` 最佳化載入；Landing Page Hero 無大圖 |
| CLS  | 圖片元素有固定尺寸；骨架載入狀態佔位                      |
| INP  | 按鈕 transition 流暢；無阻塞主執行緒的重計算              |

### 其他

- 全域 CSS 使用 Tailwind v4 的 `@import "tailwindcss"` + `@tailwindcss/postcss`，只產出使用到的樣式
- ESLint 啟用 `core-web-vitals` 規則集，在開發階段捕捉效能問題
- `html2canvas`（分享圖片生成）僅在客戶端按需使用，不影響初始載入
