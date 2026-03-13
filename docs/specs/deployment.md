# Music Match 部署與環境設定文件

> 版本：1.0.0 | 日期：2026-03-12

---

## 目錄

1. [本地開發環境設定](#1-本地開發環境設定)
2. [Spotify Developer Dashboard 設定](#2-spotify-developer-dashboard-設定)
3. [Vercel 部署步驟](#3-vercel-部署步驟)
4. [常見問題排除](#4-常見問題排除)

---

## 1. 本地開發環境設定

### 1.1 安裝相依套件

本專案使用 **pnpm** 作為套件管理工具：

```bash
pnpm install
```

### 1.2 設定環境變數

複製範本並填入實際值：

```bash
cp .env.example .env.local
```

編輯 `.env.local`：

```bash
# Spotify App Client ID
# 從 Spotify Developer Dashboard 取得（詳見第 2 節）
SPOTIFY_CLIENT_ID=your_spotify_client_id_here

# 本地開發用 App URL（不含結尾斜線）
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **注意**：`.env.local` 已被 `.gitignore` 排除，不會進入版控。
> 請勿將真實的 Client ID 提交到 Git。

### 1.3 啟動開發伺服器

```bash
pnpm dev
```

開啟瀏覽器前往 [http://localhost:3000](http://localhost:3000)。

### 1.4 其他常用指令

```bash
pnpm build        # 建置 production bundle
pnpm start        # 啟動 production server（需先 build）
pnpm lint         # 執行 ESLint 檢查
pnpm test         # 執行測試（單次）
pnpm test:watch   # 執行測試（監聽模式）
```

### 1.5 本地測試 OAuth 的注意事項

**本地開發時，Redirect URI 必須是 `http://localhost:3000/api/auth/callback`**，
且這個 URI 需要同時在以下兩個地方設定一致：

1. `.env.local` 的 `NEXT_PUBLIC_APP_URL=http://localhost:3000`（程式碼會自動組成 callback URL）
2. Spotify Developer Dashboard 的 Redirect URIs 白名單（詳見第 2 節）

若這兩個地方不一致，Spotify 會拒絕 callback 並回傳 `INVALID_CLIENT: Invalid redirect URI` 錯誤。

---

## 2. Spotify Developer Dashboard 設定

### 2.1 建立 Spotify App

1. 前往 [https://developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. 登入你的 Spotify 帳號
3. 點擊右上角 **「Create app」**
4. 填寫表單：

   | 欄位            | 填寫內容                    |
   | --------------- | --------------------------- |
   | App name        | `Music Match`（或自訂名稱） |
   | App description | `音樂品味配對網站`          |
   | Website         | 留空，或填入 Vercel 網址    |
   | Redirect URI    | 見下方說明                  |
   | API/SDKs        | 勾選 **Web API**            |

5. 勾選同意使用條款，點擊 **「Save」**

### 2.2 設定 Redirect URIs

建立 App 後，需要在 **Settings** 頁面加入 Redirect URI。
點擊 Dashboard 上你的 App → 右上角 **「Edit settings」**，在 **Redirect URIs** 欄位依序加入：

```
# 本地開發
http://localhost:3000/api/auth/callback

# Vercel 正式環境（部署後填入，將 your-app 換成你的 Vercel 域名）
https://your-app.vercel.app/api/auth/callback

# 如果有自訂網域
https://yourdomain.com/api/auth/callback
```

每輸入一個 URI 後點擊 **「Add」**，全部加完後點擊 **「Save」**。

> **重要**：URI 必須完全相符（包含路徑大小寫），多一個斜線或少一個字元都會失敗。

### 2.3 取得 Client ID

在 App 的 Dashboard 頁面，**Client ID** 顯示在頁面上方。點擊旁邊的複製按鈕即可取得。

這個值就是 `.env.local` 和 Vercel 環境變數裡的 `SPOTIFY_CLIENT_ID`。

> **注意**：本專案採用 PKCE 流程，**不需要 Client Secret**。
> 請勿將 Client Secret 複製到任何設定檔或環境變數中。

### 2.4 確認所需 Scopes

本專案使用以下兩個 scope（已在程式碼中定義於 `lib/spotify/auth.ts`）：

| Scope               | 用途                                   |
| ------------------- | -------------------------------------- |
| `user-top-read`     | 讀取使用者的 top artists 和 top tracks |
| `user-read-private` | 讀取使用者基本資料（顯示名稱、頭像）   |

這些 scope 會在 OAuth 授權頁面顯示給使用者確認，無需在 Dashboard 另行設定。

### 2.5 設定 Quota Extension（選用）

新建立的 Spotify App 預設在 **Development Mode**，僅限 25 位使用者存取（需手動加入白名單）。

若要開放給任何人使用，需申請 **Quota Extension**：

1. 進入 App Settings → 點擊 **「Request quota extension」**
2. 填寫申請表，說明用途
3. Spotify 審核通常需要數天

> 開發和測試階段不需要申請，只需在 Dashboard 將測試帳號加入 Users 清單即可。

---

## 3. Vercel 部署步驟

### 3.1 前置條件

- GitHub 上已有此專案的 repository
- Vercel 帳號（可用 GitHub 帳號直接登入）

### 3.2 連接 GitHub 到 Vercel

1. 前往 [https://vercel.com/new](https://vercel.com/new)
2. 點擊 **「Import Git Repository」**
3. 選擇 GitHub，授權 Vercel 存取你的 repository
4. 找到 `music-match` repo，點擊 **「Import」**

### 3.3 Build 設定

Vercel 會自動偵測 Next.js 專案，以下設定通常不需要手動調整：

| 設定項目         | 值                              |
| ---------------- | ------------------------------- |
| Framework Preset | Next.js（自動偵測）             |
| Root Directory   | `./`（預設）                    |
| Build Command    | `pnpm build`（或 `next build`） |
| Output Directory | `.next`（自動）                 |
| Install Command  | `pnpm install`（自動偵測 pnpm） |
| Node.js Version  | 20.x（建議）                    |

### 3.4 設定環境變數

在 **「Environment Variables」** 區塊，依序加入以下兩個變數：

| Key                   | Value                                       | Environment                      |
| --------------------- | ------------------------------------------- | -------------------------------- |
| `SPOTIFY_CLIENT_ID`   | 從 Spotify Dashboard 取得的 Client ID       | Production, Preview, Development |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app`（部署後取得） | Production                       |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000`                     | Development                      |

> **部署順序說明**：`NEXT_PUBLIC_APP_URL` 需要填入 Vercel 的網址，但網址要部署後才知道。
> 可以先部署一次取得網址，再回來更新這個環境變數，然後 Redeploy 即可。

點擊 **「Deploy」** 開始部署。

### 3.5 部署後設定

部署完成後：

1. 複製 Vercel 分配的網址（例如 `https://music-match-abc123.vercel.app`）
2. 回到 Vercel → 專案 Settings → Environment Variables，更新 `NEXT_PUBLIC_APP_URL` 為正確的 Vercel 網址
3. 回到 Spotify Developer Dashboard，在 Redirect URIs 加入 `https://your-app.vercel.app/api/auth/callback`
4. 在 Vercel 專案頁面點擊 **「Redeploy」** 讓設定生效

### 3.6 自訂網域（選用）

1. 在 Vercel 專案 Settings → **Domains** 加入自訂網域
2. 按照指示設定 DNS records
3. 更新 `NEXT_PUBLIC_APP_URL` 為自訂網域
4. 在 Spotify Dashboard 加入對應的 Redirect URI
5. Redeploy

---

## 4. 常見問題排除

### OAuth Callback 失敗

**症狀**：登入後 Spotify 顯示 `INVALID_CLIENT: Invalid redirect URI`

**原因與解法**：

| 可能原因                                       | 解法                                                                                                                                |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Redirect URI 未加入 Spotify Dashboard          | 在 Dashboard → Edit settings → Redirect URIs 加入對應 URI                                                                           |
| `NEXT_PUBLIC_APP_URL` 設定錯誤                 | 確認不含結尾斜線，例如 `http://localhost:3000`（不是 `http://localhost:3000/`）                                                     |
| 本地用 `127.0.0.1` 但 Dashboard 設 `localhost` | 統一使用 `http://localhost:3000`                                                                                                    |
| Vercel Preview 網址與 Dashboard 設定不符       | Preview deployment 會有不同的網址，可在 Spotify Dashboard 加入 `https://*.vercel.app/api/auth/callback` 或針對每個 Preview 手動加入 |

---

**症狀**：Spotify 授權後跳回 `/api/auth/callback` 但出現 `state mismatch` 錯誤

**原因**：CSRF state 驗證失敗，通常是 cookie 被阻擋。

**解法**：

- 確認瀏覽器沒有封鎖 third-party cookies
- 確認 Vercel 部署使用 HTTPS（`sameSite: lax` + `secure: true` 的 cookie 只在 HTTPS 下有效）
- 本地開發環境（HTTP）應該正常，若還是失敗請清除瀏覽器 cookies 後重試

---

### CORS 問題

**症狀**：瀏覽器 console 出現 CORS error，通常是 `api.spotify.com` 相關請求

**原因**：前端直接呼叫 Spotify API 會遇到 CORS 限制。

**解法**：所有 Spotify API 呼叫都應透過 Next.js Route Handlers 進行 proxy（即 `/api/spotify/*` 路由），不要從前端直接 `fetch` Spotify API。

架構設計中所有 `lib/spotify/client.ts` 的函式應只在 Route Handlers（Server-side）中呼叫，不要在 Client Components 中使用。

---

### Token 過期處理

**症狀**：使用一段時間後，API 呼叫回傳 `401 Unauthorized` 或前端顯示「Spotify token expired」

**原因**：Spotify access token 預設有效期為 **1 小時**（3600 秒）。本專案將過期時間存在 `localStorage` 的 `musicmatch_user_profile.tokenExpiresAt`。

**目前行為**：`lib/storage/index.ts` 的 `isTokenExpired()` 可以偵測是否過期，Route Handlers 收到 401 時會回傳 `{ error: "Spotify token expired or invalid" }`。

**處理方式**：

1. **手動重新登入**（現行方式）：當 token 過期時，引導使用者重新走一次 OAuth 流程
2. **Refresh Token**（進階，選用）：Spotify 的 PKCE 流程可選擇性取得 `refresh_token`，透過 `/api/token` 換取新的 access token，無需重新登入

若要實作 token refresh：

- 在 `exchangeCodeForToken` 的 response 中存下 `refresh_token`（目前型別定義中已有 `refresh_token?: string`）
- 在 `isTokenExpired()` 返回 `true` 時，呼叫 Spotify token endpoint 換取新 token
- 更新 localStorage 中的 `accessToken` 和 `tokenExpiresAt`

---

### 其他常見問題

**問題**：本地執行 `pnpm dev` 後，瀏覽器顯示空白頁或 404

**解法**：確認 `.env.local` 已正確建立且包含兩個必要的環境變數，然後重新執行 `pnpm dev`（Next.js 需要重啟才能讀取新的環境變數）。

---

**問題**：Spotify App 在 Development Mode，朋友無法登入

**解法**：在 Spotify Developer Dashboard → 你的 App → **User Management**，將朋友的 Spotify 帳號（Email）加入白名單，最多可加 25 位。若需要開放給所有人，參考第 2.5 節申請 Quota Extension。

---

**問題**：`NEXT_PUBLIC_APP_URL` 與 `SPOTIFY_CLIENT_ID` 在 Vercel 更新後沒有生效

**解法**：環境變數更新後，Vercel 不會自動 Redeploy。需手動前往 Deployments 頁面點擊最新的 deployment → **「Redeploy」**，或推一個新的 commit 觸發重新部署。
