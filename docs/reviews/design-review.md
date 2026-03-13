# MusicMatch 設計 Review 報告

> UI/UX 設計師針對前端實作的設計一致性審查
> 日期：2026-03-12

---

## 總覽

整體而言，前端實作**高度符合**設計規範，品質優秀。配色方案、字型系統、元件結構、動畫效果都正確實作了設計文件中的規範。以下是逐項審查結果。

**評分：9/10** — 僅有少數偏差需要調整。

---

## PASS — 符合設計規範的項目

### 1. 配色方案

- **背景色**：`bg-base` (#0F0F1A)、`bg-surface` (#1A1A2E)、`bg-surface-hover` (#252540) — 全部正確定義於 `globals.css` 的 `@theme inline` 區塊
- **主色漸層**：`from-violet-500 to-pink-500` (#8B5CF6 → #EC4899) — 在 CTA 按鈕、標題文字、進度條、分數顯示中統一使用
- **文字色**：主文字 `text-slate-50`、次文字 `text-slate-400`、弱化文字 `text-slate-500` — 層級分明，完全符合規範
- **邊框光暈**：`border-border-glow` / `border-border-glow-hover` 自訂色正確
- **霓虹陰影**：Button 元件使用 `shadow-[0_0_20px_rgba(139,92,246,0.3)]`，符合 `shadow-neon-violet` 的定義

### 2. 字型系統

- **`layout.tsx`** 使用 `next/font/google` 正確載入三套字型：
  - Plus Jakarta Sans (700, 800) → `--font-display`
  - Inter (400, 500, 600) → `--font-sans`
  - Space Grotesk (700) → `--font-mono`
- `globals.css` 中正確設定 `body { font-family: var(--font-sans); }`
- 各頁面標題一致使用 `font-display font-extrabold`
- 分數數字使用 `font-mono font-bold`
- `lang="zh-Hant"` 設定正確

### 3. Landing Page (`app/page.tsx`)

- **Hero Section**：`min-h-screen flex items-center justify-center` — 符合全螢幕置中
- **背景光暈**：使用 `radial-gradient(ellipse at 50% 0%, rgba(139, 92, 246, 0.15), transparent 70%)` — 完全符合 `bg-glow-violet`
- **漸層標題文字**：`bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent` — 正確
- **副標題**：`text-slate-400 text-lg md:text-xl max-w-md mx-auto` — 符合
- **浮動專輯封面**：4 個元素搭配 `animate-float`，不同 `animationDelay` 和 `rotation`，mobile 隱藏 (`hidden md:block`) — 符合
- **How It Works**：三欄 `grid-cols-1 md:grid-cols-3`，數字圓圈帶漸層背景 — 符合
- **Preview Section**：透視效果 `perspective(1000px) rotateY(-2deg)` — 符合
- **Footer CTA**：底部粉色光暈 + 再次放置 CTA — 符合
- **圖示選用**：Lucide React 的 `Music`, `Disc3`, `GitCompare`, `Share2` — 完全符合規範建議

### 4. OAuth Callback (`app/auth/callback/page.tsx`)

- **音符彈跳動畫**：3 個 `Music` 圖示搭配 `animate-bounce` + 不同延遲 — 符合
- **進度條**：漸層色 `from-violet-500 to-pink-500`，`transition-all duration-500` — 符合
- **載入訊息切換**：4 段文字每 2 秒輪替 — 完全符合設計文件列出的文字
- **Suspense fallback**：提供了 fallback UI — 好的實作

### 5. Dashboard (`app/dashboard/page.tsx`)

- **Profile Header**：Avatar (`rounded-full w-20 h-20 border-2 border-violet-500`) + 使用者名稱 + 分析統計 — 符合
- **時間範圍 Tab**：三個選項（4 週 / 6 個月 / 全部時間），選中狀態帶 `bg-violet-500/20 text-violet-400 border border-violet-500/30` — 符合
- **Top Artists**：列表卡片排版，排名 `font-mono text-violet-400`，照片 `rounded-xl w-14 h-14 object-cover`，hover 放大 (`group-hover:scale-105`) — 完全符合
- **Top Tracks**：同樣的卡片排版，顯示曲目名稱和藝人 — 符合
- **兩欄並排**：`grid-cols-1 lg:grid-cols-2` — 符合響應式規範
- **Genre 分布**：標籤 + 長條圖雙展示 — 符合
- **TasteChart 動態載入**：`dynamic(() => import(...), { ssr: false })` — 符合技術建議
- **分享區塊**：複製連結 + toast 回饋 — 符合

### 6. 品味比較頁 (`app/match/page.tsx`)

- **VS Header**：兩人頭像左右對稱 + 漸層 VS 文字 + `animate-pulse-slow` — 符合
- **MatchScoreCard**：SVG 圓環進度動畫 + countup 動畫 (1500ms, ease-out) — 完全符合核心動畫規範
- **圓環漸層**：SVG `linearGradient` 使用 `#8B5CF6 → #EC4899` — 正確
- **光暈效果隨分數變化**：高分暖色 (pink)、低分冷色 (cyan) — 符合
- **趣味評語**：`getScoreLabel()` 五個分段完全符合設計文件的文字定義
- **共同愛好**：藝人卡片 + 類型標籤 — 符合
- **雷達圖**：使用者 A 紫色 `#8B5CF6`、使用者 B 粉色 `#EC4899`，`fillOpacity={0.3}` 半透明疊加 — 符合
- **獨特品味**：`grid-cols-1 md:grid-cols-2`，A 用 violet 標籤、B 用 pink 標籤 — 符合（而且 B 用粉色標籤做出視覺區隔，很好的決定）
- **操作區**：分享連結 + 跟其他人比較 — 符合

### 7. 元件系統

- **Button**：三種 variant (primary/secondary/ghost) 的樣式完全符合設計規範的 class 定義
- **Card**：standard 和 glass 兩種 variant — 符合
- **Avatar**：三種尺寸 (sm/md/lg)，圓形裁切，violet 邊框，fallback 顯示首字母 — 符合
- **NavBar**：`sticky top-0 z-50 bg-base/80 backdrop-blur-lg border-b border-white/5 h-16` — 逐字符合

### 8. 無障礙設計

- **`prefers-reduced-motion`**：`globals.css` 第 37-43 行正確實作 — 符合
- **Avatar fallback**：使用 `aria-label` — 好的實作
- **語義化**：頁面使用 `<main>`, `<nav>`, `<section>`, `<footer>` — 符合

### 9. 響應式設計

- 所有頁面使用 mobile-first 的 Tailwind 斷點 (`md:`, `lg:`)
- 容器 `max-w-7xl mx-auto px-4 md:px-8 lg:px-16` — 符合
- Grid 佈局正確從垂直堆疊 → 水平並排

---

## ISSUE — 需要調整的項目

### Issue 1: 雷達圖缺少「流行度」和「探索度」維度

**嚴重程度**：中

**規範要求**：雷達圖應有 6 個維度 — 流行度 (Popularity) / 能量 (Energy) / 舞曲性 (Danceability) / 原聲性 (Acousticness) / 情緒正向 (Valence) / 探索度 (Diversity)

**實際實作** (`TasteChart.tsx:20-26`)：只有 5 個維度 — 能量 / 情緒正向 / 舞曲性 / 原聲性 / 純樂器 (instrumentalness)

**差異**：

- 缺少「流行度 (popularity)」
- 缺少「探索度 (diversity)」
- 多了「純樂器 (instrumentalness)」（設計規範中未列入）

**建議修改**：

- `AudioProfile` type 需要新增 `popularity` 和 `diversity` 欄位
- 移除 `instrumentalness` 或保留但需要更新設計文件
- 如果 Spotify API 無法直接提供 popularity 和 diversity，可以從 top artists 的 popularity 平均值和 genre 數量計算得出

**註**：此問題可能需要同步修改後端分析邏輯（`lib/analysis/taste.ts`），建議和後端工程師討論。

---

### Issue 2: 缺少品味人格標籤

**嚴重程度**：低

**規範要求**：Profile Header 應顯示品味人格標籤（如「Eclectic Explorer」「Nostalgia Buff」「Mainstream Maven」），使用漸層背景徽章。

**實際實作** (`dashboard/page.tsx:89-95`)：只有使用者名稱和分析統計，沒有人格標籤。

**建議修改**：

- 在 `buildMusicTaste()` 或新函數中，根據聆聽習慣（genre 多樣性、popularity 分布、年代偏好等）產生一個人格標籤字串
- 在 Profile Header 的名字下方加上漸層徽章顯示

---

### Issue 3: 時間範圍 Tab 選中狀態缺少底部漸層線

**嚴重程度**：低

**規範要求**：選中狀態帶底部漸層線。

**實際實作** (`dashboard/page.tsx:107-111`)：選中狀態使用 `bg-violet-500/20 text-violet-400 border border-violet-500/30`，是一個包圍邊框而不是底部漸層線。

**建議修改**：

- 現有的包圍邊框設計其實也不錯，視覺上清楚。可以保留現有實作，或改用 `border-b-2 border-transparent` + 選中時 `border-b-2 border-violet-500`。
- **我傾向接受目前的實作**，因為它的視覺效果其實更明確，這是一個合理的設計適應。

---

### Issue 4: Genre 分布缺少泡泡圖 (Bubble Chart)

**嚴重程度**：低

**規範要求**：主視覺為互動式泡泡圖 (Bubble Chart)，輔助為橫向長條圖。

**實際實作** (`GenreCloud.tsx`)：只有標籤雲 + 長條圖，缺少泡泡圖。

**建議修改**：

- 泡泡圖可以用 Recharts 的 `ScatterChart` 搭配自訂圓圈大小實作
- 但考量到實作複雜度和實際價值，目前的標籤雲 + 長條圖組合已經能清楚表達 genre 分布
- **建議列為 P2 功能**，未來迭代再加入

---

### Issue 5: 列表缺少 Intersection Observer 進場動畫

**嚴重程度**：低

**規範要求**：列表項目滾動進入視野時從下方淡入，依次出現（使用 Intersection Observer）。

**實際實作**：`TopArtistsList.tsx` 有設定 `animationDelay`，但沒有搭配 Intersection Observer 觸發。列表項目是直接顯示的，沒有進場動畫。

**建議修改**：

- 使用 Framer Motion 的 `motion.div` + `whileInView` 或自建 `useIntersectionObserver` hook
- 搭配 `opacity: 0 → 1` 和 `translateY: 20px → 0` 的過渡效果
- 每項延遲 80ms（`animationDelay` 值已經正確設定了）
- **建議列為 P2 功能**

---

### Issue 6: 缺少儲存結果圖片功能

**嚴重程度**：低

**規範要求**：品味比較結果頁應有「儲存結果圖片」按鈕，使用 html2canvas 截取結果區塊生成分享圖。

**實際實作** (`match/page.tsx:210-238`)：只有「分享連結」和「跟其他人比較」兩個按鈕，沒有圖片儲存功能。

**建議修改**：

- 新增第三個按鈕「儲存結果圖片」
- 使用 `html2canvas` 截取 MatchScoreCard + CommonArtists 區塊
- 生成 1080x1080 或 1080x1920 的分享圖
- **建議列為 P1 功能**，這是設計中強調的社交分享核心體驗

---

## 總結

| 類別           | 符合度                         |
| -------------- | ------------------------------ |
| 配色方案       | 100%                           |
| 字型系統       | 100%                           |
| 元件系統       | 100%                           |
| Landing Page   | 100%                           |
| OAuth Callback | 100%                           |
| Dashboard      | 85% — 缺品味人格標籤           |
| 品味比較頁     | 90% — 缺圖片儲存               |
| 雷達圖         | 80% — 維度不完全匹配           |
| 動畫效果       | 85% — 核心動畫都有，缺列表進場 |
| 無障礙         | 95%                            |
| 響應式         | 100%                           |

### 優先處理建議

| 優先級 | Issue                 | 原因                   |
| ------ | --------------------- | ---------------------- |
| P1     | Issue 6: 儲存結果圖片 | 社交分享是產品核心價值 |
| P2     | Issue 1: 雷達圖維度   | 需要和後端協調         |
| P2     | Issue 2: 品味人格標籤 | 增加趣味性但非核心     |
| P3     | Issue 5: 列表進場動畫 | 體驗優化               |
| P3     | Issue 4: 泡泡圖       | 體驗優化               |
| Skip   | Issue 3: Tab 樣式     | 現有設計已足夠好       |
