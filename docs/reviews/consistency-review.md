# MusicMatch 功能與文件一致性檢查報告

> 檢查日期：2026-03-13
> 檢查範圍：Demo 模式功能 review + 所有 docs/ 文件與程式碼的一致性

---

## 1. Demo 模式功能 Review

### 1.1 Demo 流程完整性

| 流程步驟                 | 狀態 | 說明                                                                             |
| ------------------------ | ---- | -------------------------------------------------------------------------------- |
| Landing Page 入口        | OK   | `app/page.tsx` Hero Section 和 Footer CTA 都有 `<DemoSelector />`                |
| 角色選擇介面             | OK   | `DemoSelector.tsx` 提供 3 個角色選擇（Rock Soul / Party Mode / Pop Star）        |
| 選擇後設定 localStorage  | OK   | `handleSelect` 正確呼叫 `setDemoMode(true)` + `setUserProfile` + `setMusicTaste` |
| 導向 Dashboard           | OK   | 選擇後 `router.push('/dashboard')`                                               |
| Dashboard 顯示 Demo 資料 | OK   | `useSpotifyAuth` 有 `isDemo` 狀態，Demo 模式下跳過 token 過期檢查                |
| NavBar Demo 標籤         | OK   | `NavBar.tsx` 在 `isDemo` 時顯示 amber 色的「Demo Mode」徽章                      |
| 登出清除 Demo 狀態       | OK   | `clearAuth()` 會清除 `DEMO_MODE` key                                             |

### 1.2 Demo 使用者之間的比較

| 項目              | 狀態   | 說明                                                                                                                   |
| ----------------- | ------ | ---------------------------------------------------------------------------------------------------------------------- |
| 產生分享連結      | OK     | Demo 使用者的 MusicTaste 可以正常序列化為 Base64                                                                       |
| 切換角色後比較    | 需注意 | 使用者需要：1) 用角色 A 產生連結 2) 登出 3) 用角色 B 開啟連結。流程略繁瑣但功能上可行                                  |
| Demo 角色資料品質 | OK     | 3 組角色各有 12 位藝人 + 12 首歌 + 完整 genres + audioProfile，品味風格差異明顯（Rock/Electronic/Pop），比較結果有意義 |

### 1.3 Spotify 登入機制保留情況

| 項目                                          | 狀態                                       |
| --------------------------------------------- | ------------------------------------------ |
| `SpotifyLoginButton` 仍在 Landing Page        | OK                                         |
| OAuth PKCE 流程完整 (`lib/spotify/auth.ts`)   | OK                                         |
| `useSpotifyAuth` 同時支援 Spotify 登入和 Demo | OK                                         |
| token 過期機制不影響 Demo 模式                | OK — Demo 模式跳過 `isTokenExpired()` 檢查 |

### 1.4 Demo 模式功能建議

- 目前 Demo 只有 3 個角色。`DEMO_CHARACTERS` 陣列中只有 `demo_rock`、`demo_electro`、`demo_pop`，team lead 提到的「6 組 demo 使用者」可能需要確認是否還需要新增 3 組（如 Hip-hop、Jazz、K-pop）。
- Demo 角色沒有頭像（`imageUrl: null`），Dashboard 會使用 fallback 首字母顯示，但 Match 頁面的 VS 對比效果會略顯單薄。

---

## 2. 文件一致性檢查

### 2.1 `docs/architecture.md`

| 不一致項目                                                                 | 嚴重性 | 說明                                                                                                                                                          |
| -------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js 版本寫 15                                                          | **P2** | 程式碼實際使用 Next.js **16.1.6**（`package.json`），文件寫「Next.js 15 (App Router)」                                                                        |
| AudioProfile 維度過時                                                      | **P1** | 文件列出 5 個維度（energy, valence, danceability, acousticness, instrumentalness），程式碼已改為 4 個維度（**popularity, diversity, mainstream, freshness**） |
| AudioProfile 資料來源描述過時                                              | **P1** | 文件寫「各指標為 0-1 的平均值，來自 Spotify Audio Features」，實際已改為從 artists popularity/genres 和 tracks 推算的替代演算法                               |
| 相似度權重過時                                                             | **P1** | 文件寫 `genres * 0.4 + artists * 0.4 + audio * 0.2`，程式碼已改為 `genres * 0.45 + artists * 0.4 + audio * 0.15`                                              |
| `calcAudioScore` 程式碼範例過時                                            | **P1** | 文件中的 `calcAudioScore` 使用舊維度名稱（energy 等），需更新為新維度                                                                                         |
| API 路由列出 `audio-features/route.ts`                                     | **P1** | 該 endpoint 已被移除（檔案不存在），需從 API 路由清單和目錄結構中刪除                                                                                         |
| OAuth 流程描述提到 `code_verifier` 存 localStorage                         | **P2** | 應改為 HttpOnly Cookie（已在其他文件修正，此處漏改）                                                                                                          |
| 缺少 Demo 模式相關描述                                                     | **P2** | 架構文件未提及 Demo 模式的存在和運作方式                                                                                                                      |
| 目錄結構缺少 `lib/demo/`、`components/auth/DemoSelector.tsx`、`NavBar.tsx` | **P2** | 新增的檔案未反映在目錄結構中                                                                                                                                  |
| localStorage KEYS 缺少 `DEMO_MODE`                                         | **P3** | storage 的說明未提到 `musicmatch_demo_mode` key                                                                                                               |
| `SpotifyAudioFeatures` interface 已不存在於程式碼                          | **P1** | `lib/spotify/types.ts` 已移除此 interface 和 `SpotifyAudioFeaturesResponse`，但文件仍列出                                                                     |
| `buildMusicTaste` 函式簽名過時                                             | **P2** | 文件暗示需要 `audioFeatures` 參數，實際只接受 `(userId, artists, tracks)`                                                                                     |

### 2.2 `docs/api-spec.md`

| 不一致項目                                                   | 嚴重性 | 說明                                                                                              |
| ------------------------------------------------------------ | ------ | ------------------------------------------------------------------------------------------------- |
| Section 3.7 `GET /api/spotify/audio-features`                | **P1** | 整個端點已移除，文件仍有完整規格（288-343 行），應標記為「已廢棄/移除」或整段刪除                 |
| API 總覽表仍列出 `audio-features`                            | **P1** | 第 24 行 Spotify 資料代理端點表格中仍列出此端點                                                   |
| Section 4.1 `SpotifyAudioFeatures → AudioProfile` 轉換表過時 | **P1** | 列出 energy/valence/danceability/acousticness/instrumentalness 到 AudioProfile 的對應，已完全失效 |
| Section 4.2 `AudioProfile` interface 過時                    | **P1** | 寫的是 5 個舊維度，應改為 4 個新維度（popularity, diversity, mainstream, freshness）              |
| Section 4.3 `AudioProfileSchema` 過時                        | **P1** | Zod schema 列出舊維度，`share.ts` 實際使用新維度                                                  |
| Section 6.1 相似度總分公式過時                               | **P1** | 寫 `0.4 + 0.4 + 0.2`，應為 `0.45 + 0.4 + 0.15`                                                    |
| Section 6.4 Audio Profile 相似度描述過時                     | **P1** | 寫比較 5 個維度（energy 等），應為 4 個維度（popularity 等）                                      |
| Section 9 檔案結構仍列出 `audio-features/route.ts`           | **P2** | 需移除                                                                                            |
| 缺少 Spotify Development Mode 限制說明                       | **P2** | 未提到 genres/popularity 可能拿不到的降級行為                                                     |
| `client.ts` 實際已移除 `fetchAudioFeatures` 函式             | **P1** | 文件仍在 API 呼叫清單中列出此函式                                                                 |

### 2.3 `docs/bdd-specs.feature`

| 不一致項目                                   | 嚴重性 | 說明                                                                                                                                                                                      |
| -------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Feature 2 分析步驟提到 `audio features`      | **P1** | 第 128 行「系統依序呼叫 Spotify API 取得 top artists、top tracks、audio features」，`audio features` 已不再獨立呼叫                                                                       |
| Feature 2 進度條步驟表 60% 對應的訊息        | **P2** | 進度表顯示 20%→40%→60%→90%，程式碼 `useMusicTaste.ts` 實際為 20%→40%→70%→90%（因移除 audio features 步驟後調整）                                                                          |
| Feature 3 相似度權重不一致                   | **P1** | 第 280-283 行寫 genres 40%、artists 40%、audio 20%，應為 genres 45%、artists 40%、audio 15%                                                                                               |
| Feature 3 雷達圖描述寫「六維度」             | **P1** | 第 308 行寫「六維度：流行度/能量/舞曲性/原聲性/情緒正向/探索度」，實際為四維度（popularity/diversity/mainstream/freshness）                                                               |
| Feature 5 提到 `audio features` 降級行為過時 | **P2** | 第 494-500 行「使用者只有 Top Artists 但沒有 Audio Features」scenario 描述的是舊架構的 fallback，現在 audioProfile 完全由 artists+tracks 計算，不再有「audio features 都回傳 null」的情境 |
| Feature 5 雷達圖寫「正五邊形」               | **P3** | 因維度從 5 改為 4，降級時應顯示「正四邊形」（如果維度全相同）                                                                                                                             |
| 缺少 Demo 模式 Feature                       | **P1** | 完全沒有 Demo 模式的 Scenarios，需新增 Feature 涵蓋：選擇 Demo 角色、Demo 模式 Dashboard 顯示、Demo 模式下比較、Demo 模式登出                                                             |
| 缺少 Spotify Development Mode 限制 scenarios | **P2** | 未涵蓋 genres/popularity 為空時的智慧降級行為                                                                                                                                             |

### 2.4 `docs/design-spec.md`

| 不一致項目                                 | 嚴重性 | 說明                                                                                                                               |
| ------------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| 雷達圖維度描述過時                         | **P2** | Section 6.4 寫六個維度「流行度 / 能量 / 舞曲性 / 原聲性 / 情緒正向 / 探索度」，應更新為四維度「流行度 / 多元性 / 主流度 / 新鮮度」 |
| 缺少 Demo 選擇介面設計                     | **P2** | 沒有 DemoSelector 元件的設計規範（Landing Page 入口、角色卡片樣式、Demo Mode 徽章）                                                |
| 缺少 NavBar Demo Mode 標籤設計             | **P3** | NavBar 實際有 amber 色「Demo Mode」徽章，設計文件未記錄                                                                            |
| Tailwind 配置範例使用 `tailwind.config.js` | **P3** | 實際使用 Tailwind v4 的 `@theme inline` 在 `globals.css` 中定義，非傳統 config 檔                                                  |

### 2.5 `docs/frontend-spec.md`

| 不一致項目                                   | 嚴重性 | 說明                                                                                                                 |
| -------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| `TasteChart` 五個維度描述過時                | **P1** | Section 4.2 TasteChart 寫「五個維度：能量、情緒正向、舞曲性、原聲性、純樂器」，應為四維度                            |
| `useSpotifyAuth` 回傳值缺少 `isDemo`         | **P1** | Section 5 只列出 `{ user, isLoading, isAuthenticated, login, logout, saveUser }`，缺少 `isDemo`                      |
| 資料流描述提到 `audio features`              | **P2** | Section 5 資料流寫「依序呼叫 Spotify API（profile → artists → tracks → audio features）」，audio features 步驟已移除 |
| `useMusicTaste` 進度步驟過時                 | **P2** | Section 5 寫「20 → 40 → 60 → 90 → 100」，實際為「20 → 40 → 70 → 90 → 100」                                           |
| API 呼叫清單列出 `fetchAudioFeatures`        | **P1** | Section 6 API 呼叫清單仍列出此函式，程式碼已移除                                                                     |
| Route Handlers 列出 `audio-features`         | **P1** | Section 6 Route Handlers 表格仍列出此端點                                                                            |
| 專案結構缺少 `lib/demo/`、`DemoSelector.tsx` | **P2** | Section 2 目錄結構未反映新增的 Demo 相關檔案                                                                         |
| NavBar 元件描述缺少 Demo Mode 徽章           | **P2** | Section 4.1 NavBar 描述未提到 `isDemo` 狀態和 Demo Mode 標籤                                                         |
| Landing Page 元件描述缺少 `DemoSelector`     | **P2** | Section 3 Landing Page 的「關鍵元件」未列出 `DemoSelector`                                                           |
| `localStorage` 使用表缺少 `DEMO_MODE` key    | **P2** | Section 5 localStorage 表只列出 2 個 key，缺少 `musicmatch_demo_mode`                                                |
| `BreakdownChart` 權重描述過時                | **P2** | Section 4.2 寫「音樂類型（40%）、共同藝人（40%）、聆聽風格（20%）」，應為 45%/40%/15%                                |

### 2.6 `docs/backend-conventions.md`

| 不一致項目                                                    | 嚴重性 | 說明                                                             |
| ------------------------------------------------------------- | ------ | ---------------------------------------------------------------- |
| Section 5.1 `fetchAudioFeatures` 仍被列為 client 函式命名範例 | **P2** | 此函式已移除                                                     |
| 整體上大致一致                                                | —      | 該文件側重於程式碼慣例和規範，較少受到 audio-features 移除的影響 |

### 2.7 `docs/product-roadmap.md`

| 不一致項目                                              | 嚴重性 | 說明                                                                                                                       |
| ------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------- |
| 已實作功能列出「取得 Audio Features」為已完成           | **P1** | 此功能已被移除，應標記為「已移除（改用替代演算法）」                                                                       |
| MVP 尚需完成列表過時                                    | **P2** | Landing Page、Dashboard、Match 頁面 UI 已大致完成，部分項目可移到「已實作」                                                |
| 缺少 Demo 模式在 MVP 清單中                             | **P1** | Demo 模式是重要的 MVP 功能（解決 Spotify Development Mode 5 人限制），應加入已實作清單                                     |
| 品味人格測驗標為「未來功能」但 `getTastePersona` 已存在 | **P2** | `lib/analysis/taste.ts` 已有 `getTastePersona()` 函式產生人格標籤（如 Eclectic Explorer），路線圖應反映 MVP 已包含基礎版本 |

### 2.8 `README.md`

| 不一致項目                                     | 嚴重性 | 說明                                                                                                                                          |
| ---------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 音樂品味分析描述提到 Audio Features            | **P1** | 寫「系統從 Spotify API 取得...Audio Features」和「五個音樂特徵維度（Energy、Valence、Danceability、Acousticness、Instrumentalness）」，已過時 |
| 相似度公式權重過時                             | **P1** | 寫 `Genres * 0.4 + Artists * 0.4 + Audio Profile * 0.2`，應為 `0.45 + 0.4 + 0.15`                                                             |
| Audio Profile 描述寫「五個維度」               | **P1** | 應改為四維度                                                                                                                                  |
| 專案結構提到 `audio-features`                  | **P2** | Spotify API 代理描述中仍提到 `audio-features`                                                                                                 |
| 缺少 Demo 模式說明                             | **P1** | 應加入「沒有 Spotify 帳號？可以用 Demo 模式體驗完整功能」的說明                                                                               |
| 缺少 `lib/demo/` 在專案結構中                  | **P2** | 目錄結構未列出 Demo 相關檔案                                                                                                                  |
| `components/auth/` 只列了 `SpotifyLoginButton` | **P3** | 缺少 `DemoSelector`                                                                                                                           |

---

## 3. 更新項目摘要（依優先級排序）

### P1 — 必須立即更新（功能描述與程式碼直接矛盾）

| #   | 文件                 | 更新項目                                                                                                                               |
| --- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `architecture.md`    | AudioProfile 改為 4 維度（popularity, diversity, mainstream, freshness）；移除 audio-features endpoint；更新相似度權重為 0.45/0.4/0.15 |
| 2   | `api-spec.md`        | 移除 Section 3.7 audio-features 端點；更新 AudioProfile interface 和 Zod schema；更新相似度公式；移除 `fetchAudioFeatures`             |
| 3   | `bdd-specs.feature`  | 更新相似度權重；雷達圖改為四維度；移除分析步驟中的 audio features 呼叫；新增 Demo 模式 Feature                                         |
| 4   | `frontend-spec.md`   | TasteChart 改四維度；`useSpotifyAuth` 加 `isDemo`；移除 `fetchAudioFeatures`；移除 audio-features route                                |
| 5   | `product-roadmap.md` | 「取得 Audio Features」標記為移除；新增 Demo 模式到已實作清單                                                                          |
| 6   | `README.md`          | 更新音樂品味分析描述；更新相似度公式和維度；新增 Demo 模式說明                                                                         |

### P2 — 應儘快更新（資訊不完整或細節過時）

| #   | 文件                     | 更新項目                                                                                                                 |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| 7   | `architecture.md`        | Next.js 版本改為 16；OAuth 流程改為 HttpOnly Cookie；新增 Demo 模式段落；更新目錄結構                                    |
| 8   | `api-spec.md`            | 新增 Spotify Development Mode 限制說明；更新檔案結構                                                                     |
| 9   | `bdd-specs.feature`      | 更新進度條步驟（60%→70%）；更新 audio features 降級 scenario；新增 Spotify 限制 scenarios                                |
| 10  | `design-spec.md`         | 更新雷達圖維度；新增 DemoSelector 和 Demo Mode 徽章設計說明                                                              |
| 11  | `frontend-spec.md`       | 更新資料流步驟；更新進度百分比；新增 Demo 相關檔案到專案結構；更新 NavBar 和 Landing Page 描述；更新 BreakdownChart 權重 |
| 12  | `backend-conventions.md` | 移除 `fetchAudioFeatures` 作為命名範例                                                                                   |
| 13  | `product-roadmap.md`     | 更新 MVP 尚需完成列表狀態；反映 `getTastePersona` 基礎版已實作                                                           |
| 14  | `README.md`              | 更新專案結構；新增 `DemoSelector` 到元件列表                                                                             |

### P3 — 可之後處理（影響較小的細節）

| #   | 文件                | 更新項目                                                      |
| --- | ------------------- | ------------------------------------------------------------- |
| 15  | `architecture.md`   | 補充 `DEMO_MODE` localStorage key                             |
| 16  | `design-spec.md`    | Tailwind 配置範例改為 v4 @theme 語法；新增 Demo Mode 徽章設計 |
| 17  | `bdd-specs.feature` | 修正「正五邊形」為「正四邊形」                                |
| 18  | `README.md`         | 元件列表補齊 DemoSelector                                     |

---

## 4. Demo 模式待確認事項

| 項目              | 說明                                                                                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Demo 角色數量     | Team lead 提到「6 組 demo 使用者」，目前程式碼只有 3 組（Rock/Electronic/Pop）。是否需要新增 Hip-hop、Jazz、K-pop 等角色？                                 |
| Demo 角色頭像     | 目前所有角色 `imageUrl: null`，Match 頁面 VS 對比時只會顯示 fallback 首字母。是否需要為 Demo 角色設計預設頭像？                                            |
| Demo 時間範圍切換 | Demo 模式下 Dashboard 時間範圍切換會嘗試呼叫 Spotify API（因為 `analyze()` 使用 demo_token），會失敗。是否需要為 Demo 模式禁用時間範圍切換或使用固定資料？ |
