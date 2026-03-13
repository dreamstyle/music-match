# MusicMatch

> 探索你的聽歌 DNA，跟朋友比較音樂品味，產生有趣的視覺化報告分享到社群。

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Spotify](https://img.shields.io/badge/Spotify_API-1ED760?logo=spotify&logoColor=white)](https://developer.spotify.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-black?logo=vercel)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

MusicMatch 是一個音樂品味配對網站，使用者透過 Spotify 登入後，系統會分析你的聽歌紀錄，產生專屬的音樂品味檔案。你可以產生分享連結邀請朋友比較，看看你們的品味有多合拍！

### 功能亮點

- **個人音樂檔案** — 分析你的 Top Artists、Top Tracks、Genre 分布和四維度風格雷達圖（popularity / diversity / mainstream / freshness）
- **品味配對比較** — 與朋友比較音樂品味，計算相似度分數，找出共同愛好與各自獨特風格
- **視覺化報告** — 霓虹深色主題的互動式圖表，風格雷達圖、泡泡圖、分數圓環動畫
- **Demo 模式** — 沒有 Spotify 帳號也能體驗！提供 3 位預設角色，透過獨立路由（`/demo/*`）完整預覽品味分析與比較功能
- **社群分享** — 產生精美的分享卡片圖片（支援社群貼文 1:1 與限時動態 9:16 格式）

---

## 功能截圖

| 頁面         | 截圖                                               |
| ------------ | -------------------------------------------------- |
| Landing Page | ![Landing Page](docs/screenshots/landing.png)      |
| 個人音樂檔案 | ![Dashboard](docs/screenshots/dashboard.png)       |
| 品味比較結果 | ![Match Result](docs/screenshots/match-result.png) |
| 分享卡片     | ![Share Card](docs/screenshots/share-card.png)     |

---

## 技術堆疊

| 類別     | 技術                     |
| -------- | ------------------------ |
| 框架     | Next.js 16 (App Router)  |
| 語言     | TypeScript (strict mode) |
| 樣式     | Tailwind CSS v4          |
| 認證     | Spotify OAuth 2.0 (PKCE) |
| 圖表     | Recharts                 |
| 圖片生成 | html2canvas              |
| 圖示     | Lucide React             |
| 資料驗證 | Zod v4                   |
| 資料擷取 | SWR                      |
| 測試     | Vitest + Testing Library |
| 部署     | Vercel                   |

---

## 快速開始

### 前置需求

- [Node.js](https://nodejs.org/) >= 18
- [pnpm](https://pnpm.io/) >= 9
- [Spotify Developer](https://developer.spotify.com/dashboard) 帳號

### 安裝步驟

```bash
# 1. Clone 專案
git clone https://github.com/your-username/music-match.git
cd music-match

# 2. 安裝相依套件
pnpm install

# 3. 設定環境變數
cp .env.example .env.local
# 編輯 .env.local 填入你的 Spotify Client ID

# 4. 啟動開發伺服器
pnpm dev
```

開啟瀏覽器前往 [http://127.0.0.1:3000](http://127.0.0.1:3000) 即可開始使用。

---

## 環境變數說明

| 變數名稱              | 必填 | 說明                               | 取得方式                                                                                  |
| --------------------- | ---- | ---------------------------------- | ----------------------------------------------------------------------------------------- |
| `SPOTIFY_CLIENT_ID`   | 是   | Spotify App 的 Client ID           | 前往 [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) 建立 App 取得 |
| `NEXT_PUBLIC_APP_URL` | 是   | 應用程式的公開 URL（不含結尾斜線） | 本地開發使用 `http://127.0.0.1:3000`；正式環境填入部署後的網域                            |

> **備註**：本專案使用 PKCE 授權流程，不需要 `SPOTIFY_CLIENT_SECRET`，提升前端安全性。

### Spotify App 設定

在 Spotify Developer Dashboard 中，需要將以下 URL 加入 **Redirect URIs**：

- 本地開發：`http://127.0.0.1:3000/api/auth/callback`
- 正式環境：`https://your-domain.com/api/auth/callback`

---

## 專案結構

```
music-match/
├── app/                        # Next.js App Router 頁面
│   ├── api/                    # API Route Handlers
│   │   ├── auth/               #   Spotify OAuth（login / callback / logout）
│   │   └── spotify/            #   Spotify API 代理（profile / top-artists / top-tracks）
│   ├── (auth)/login/           # 登入頁
│   ├── auth/callback/          # OAuth callback 處理頁
│   ├── dashboard/              # 個人音樂檔案頁（真實 Spotify 資料）
│   ├── demo/                   # Demo 模式頁面
│   │   ├── dashboard/          #   Demo 預覽 Dashboard
│   │   └── match/              #   Demo 預覽比較結果
│   ├── match/                  # 品味比較結果頁（真實資料）
│   ├── layout.tsx              # 根 layout
│   └── page.tsx                # 首頁（Landing Page）
├── components/                 # React 元件
│   ├── ui/                     #   通用 UI（Button、Card、Avatar、NavBar）
│   ├── auth/                   #   登入相關（SpotifyLoginButton、DemoSelector）
│   ├── dashboard/              #   個人檔案（TasteChart、TopArtistsList、GenreCloud）
│   └── match/                  #   比較結果（MatchScoreCard）
├── hooks/                      # Custom Hooks
│   ├── useSpotifyAuth.ts       #   認證狀態管理
│   └── useMusicTaste.ts        #   音樂品味分析與快取
├── lib/                        # 核心邏輯
│   ├── spotify/                #   Spotify API 封裝（client、auth、types）
│   ├── analysis/               #   品味分析（taste、similarity、share）
│   ├── demo/                   # Demo 模式預設資料（3 位角色）

│   └── storage/                #   localStorage 型別安全封裝
├── docs/                       # 文件
│   ├── architecture.md         #   系統架構文件
│   ├── design-spec.md          #   UI/UX 設計規範
│   ├── bdd-specs.feature       #   BDD 功能規格（Gherkin）
│   └── product-roadmap.md      #   產品路線圖
└── public/                     # 靜態資源
```

---

## 核心功能說明

### Spotify OAuth PKCE 登入

採用 Authorization Code with PKCE 流程，不需要在前端暴露 Client Secret。PKCE 的 `code_verifier` 和 `state` 參數透過 HttpOnly Cookie 存放於伺服器端，登入後的 `access_token` 和使用者資料存於客戶端 localStorage。

所需 Spotify Scopes：

- `user-top-read` — 讀取使用者 Top Artists / Top Tracks
- `user-read-private` — 讀取使用者基本資料

### 音樂品味分析

系統從 Spotify API 取得使用者的 Top Artists 與 Top Tracks，經過以下分析產生個人音樂品味檔案：

- **Genre 聚合** — 從 Artists 的 genres 標籤統計出現頻率，計算各類型佔比
- **AudioProfile（四維度）** — 根據 Artists 與 Tracks 資料計算：popularity（流行度）、diversity（多樣性）、mainstream（主流度）、freshness（新鮮度）
- **Smart Degradation** — 當 Spotify Development Mode 下 genres/popularity 為空時，自動以預設值 0.5 降級處理
- **品味人格標籤** — 自動生成如「Eclectic Explorer」等個性化標籤
- 支援三種時間範圍：近 4 週（short_term）、近 6 個月（medium_term）、全部時間（long_term）

### 品味相似度配對

兩位使用者的品味比較使用加權相似度演算法：

```
總分 = Genres 相似度 × 0.45 + Artists 相似度 × 0.4 + AudioProfile 相似度 × 0.15
```

- **Genres 相似度（45%）** — Jaccard Similarity（交集 / 聯集）
- **Artists 相似度（40%）** — 共同 Artists 數量佔 unique Artists 比例
- **AudioProfile 相似度（15%）** — 四維度（popularity / diversity / mainstream / freshness）差值平均後轉換為相似度

### 社群分享

配對結果透過 URL 分享，不需要後端資料庫：

1. 使用者 A 的 `MusicTaste` 序列化為 Base64 編碼嵌入 URL
2. 使用者 B 開啟連結後，自動與自己的品味比對
3. 可產生精美的分享卡片圖片，支援社群貼文（1080×1080）和 Story（1080×1920）格式

### Demo 模式

沒有 Spotify 帳號也能體驗 MusicMatch！在首頁點擊「沒有 Spotify？體驗 Demo」即可選擇預設角色：

| 角色名稱     | 代表藝人                           | 音樂風格         |
| ------------ | ---------------------------------- | ---------------- |
| 華語流行樂迷 | 周杰倫 / 五月天 / 林俊傑           | Mandopop / C-Pop |
| K-Pop 狂粉   | BTS / BLACKPINK / NewJeans         | K-Pop            |
| 聽團仔       | 落日飛車 / 草東沒有派對 / 大象體操 | Taiwanese Indie  |

每組角色各包含 12 位藝人、12 首歌曲、完整的 Genre 分布和 AudioProfile 資料。

**設計原則：Demo 是純預覽體驗，不是另一個帳號。**

- **路由分離** — Demo 使用獨立路由 `/demo/dashboard` 和 `/demo/match`，與真實路由 `/dashboard`、`/match` 完全隔離
- **存儲分離** — Demo 資料存於 sessionStorage（關閉分頁即消失），真實 Spotify 資料存於 localStorage，兩者互不干擾
- **不需要 Spotify API** — Demo 模式完全使用預建資料，零 API 呼叫

> **⚠️ Spotify Development Mode**
> 目前 Spotify App 處於 Development Mode，最多允許 **5 位授權使用者**。此模式下部分資料（artist genres、popularity）可能為空，系統已實作 smart degradation 機制。沒有 Spotify 帳號或無法被加入授權名單的使用者，可透過 Demo 模式完整體驗產品。

---

## 開發指令

```bash
# 啟動開發伺服器
pnpm dev

# 建構正式版本
pnpm build

# 啟動正式伺服器
pnpm start

# 執行 ESLint 檢查
pnpm lint

# TypeScript 型別檢查
pnpm type-check

# 執行測試
pnpm test

# 執行測試（watch 模式）
pnpm test:watch

# 執行測試 + 覆蓋率報告
pnpm coverage
```

---

## License

[MIT](LICENSE)
