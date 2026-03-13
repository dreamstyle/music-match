# MusicMatch - 視覺素材規格

> Favicon、OG Image、錯誤頁面、Loading 狀態的完整設計規範

---

## 1. Favicon 設計

### 設計概念

Favicon 以「音符 + 漸層」為核心意象，在小尺寸下仍能辨識品牌。造型為圓角方形底座搭配簡化音符符號，使用 Electric Violet → Hot Pink 漸層。

### SVG Favicon（主要）

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#EC4899"/>
    </linearGradient>
  </defs>
  <!-- 圓角方形底座 -->
  <rect width="32" height="32" rx="8" fill="#0F0F1A"/>
  <!-- 音符符號：由一個圓圈 + 一條豎線 + 一個旗幟組成 -->
  <!-- 音符圓頭 -->
  <ellipse cx="12" cy="22" rx="4.5" ry="3.5" fill="url(#g)"/>
  <!-- 音符桿 -->
  <rect x="16" y="6" width="2.5" height="16" rx="1.25" fill="url(#g)"/>
  <!-- 音符旗 -->
  <path d="M18.5 6 C18.5 6, 25 7, 25 12 C25 14, 22 13, 18.5 12.5" fill="url(#g)"/>
</svg>
```

**設計說明**：

- 底座：`#0F0F1A`（bg-base），`rx="8"` 圓角，讓 favicon 在淺色和深色瀏覽器背景都能辨識
- 音符：使用品牌漸層 `#8B5CF6 → #EC4899`
- 造型簡潔，16x16 縮小後仍可辨識

### 各尺寸規格

| 尺寸    | 用途             | 檔名                         | 說明                                   |
| ------- | ---------------- | ---------------------------- | -------------------------------------- |
| SVG     | 現代瀏覽器       | `favicon.svg`                | 主要 favicon，向量可縮放               |
| 16x16   | 瀏覽器分頁       | `favicon-16x16.png`          | 從 SVG 匯出，確保音符清晰              |
| 32x32   | 瀏覽器書籤       | `favicon-32x32.png`          | 從 SVG 匯出                            |
| 180x180 | Apple Touch Icon | `apple-touch-icon.png`       | 圓角由系統處理，底座改用 `rx="0"` 滿版 |
| 192x192 | Android Chrome   | `android-chrome-192x192.png` | PWA 用                                 |
| 512x512 | Android Chrome   | `android-chrome-512x512.png` | PWA splash                             |

### Apple Touch Icon 特別處理

180x180 版本因為 iOS 會自動加圓角遮罩，底座改為**無圓角滿版深色**，音符置中稍微放大，確保在 iOS 主畫面上視覺效果最佳。

### HTML 引用

```html
<!-- app/layout.tsx 中的 metadata -->
export const metadata: Metadata = { icons: { icon: [ { url: '/favicon.svg',
type: 'image/svg+xml' }, { url: '/favicon-32x32.png', sizes: '32x32', type:
'image/png' }, { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
], apple: '/apple-touch-icon.png', }, };
```

---

## 2. OG Image 模板

### 2.1 預設 OG Image（靜態）

**用途**：首頁、Dashboard、通用分享時使用。
**尺寸**：1200 x 630 px

#### 佈局

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  ░░░░░░ 深色背景 + 漸層光暈 ░░░░░░░░░░░░░░░░░░░░░░░░  │
│                                                          │
│                                                          │
│            ♪  MusicMatch                                 │
│                                                          │
│            你的音樂品味，                                  │
│            有多獨特？                                     │
│                                                          │
│            探索聽歌 DNA，跟朋友比較音樂品味                │
│                                                          │
│                                                          │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ musicmatch.app ░░░░░  │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

#### 設計規範

- **背景**：`#0F0F1A` 純色底
- **光暈效果**：左上角紫色光暈 `radial-gradient(circle at 20% 30%, rgba(139, 92, 246, 0.25), transparent 60%)`，右下角粉色光暈 `radial-gradient(circle at 80% 70%, rgba(236, 72, 153, 0.2), transparent 60%)`
- **Logo 區**：左側音符圖示（漸層色）+ 「MusicMatch」文字，`Plus Jakarta Sans 700`，28px，白色
- **主標題**：`Plus Jakarta Sans 800`，64px，漸層文字（圖片中需 bake 為實色，建議左段用 `#8B5CF6`、右段用 `#EC4899`）
- **副標題**：`Inter 400`，24px，`#94A3B8` (slate-400)
- **底部**：`musicmatch.app` 文字，`Inter 500`，18px，`#64748B` (slate-500)，靠右下角
- **邊框**（可選）：1px `rgba(139, 92, 246, 0.2)` 內邊框，加上微妙的精緻感

### 2.2 動態 OG Image（品味比較結果）

**用途**：分享比較結果連結時自動產生。
**尺寸**：1200 x 630 px
**技術**：使用 `@vercel/og`（Satori）在 Edge Runtime 動態生成。

#### 佈局

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  ♪ MusicMatch                                            │
│                                                          │
│     ┌──────┐                        ┌──────┐            │
│     │      │                        │      │            │
│     │ 👤 A │         87%            │ 👤 B │            │
│     │      │                        │      │            │
│     └──────┘                        └──────┘            │
│      Nate            VS              Alice               │
│                                                          │
│            品味超合拍，可以一起去音樂祭！                  │
│                                                          │
│       [indie pop]  [alt rock]  [dream pop]               │
│                                                          │
│                                    musicmatch.app        │
└──────────────────────────────────────────────────────────┘
```

#### 設計規範

- **背景**：同預設 OG，深色 + 雙色光暈
- **Logo**：左上角，小尺寸，`Plus Jakarta Sans 700`，20px
- **頭像**：兩個圓形，80x80px，`border: 3px solid #8B5CF6`（A）/ `#EC4899`（B），無圖片時顯示首字母+漸層背景
- **分數**：`Space Grotesk 700`，96px，置中
  - 根據分數選色：>=70 用漸層色系（紫→粉），50-69 用 `#8B5CF6`，<50 用 `#06B6D4`
- **VS 文字**：`Plus Jakarta Sans 700`，20px，`#64748B`
- **使用者名稱**：`Inter 600`，18px，白色，頭像下方
- **評語**：`Inter 500`，22px，`#94A3B8`
- **共同 Genre 標籤**：圓角矩形，背景 `rgba(139, 92, 246, 0.2)`，文字 `#A78BFA`，`Inter 500` 14px，最多顯示 3 個
- **品牌**：右下角 `musicmatch.app`

#### Next.js Route Handler 路徑

```
app/api/og/route.tsx
```

接受 query params：`?score=87&nameA=Nate&nameB=Alice&genres=indie+pop,alt+rock,dream+pop`

---

## 3. 404 / Error 頁面設計

### 3.1 404 頁面 (`app/not-found.tsx`)

#### 佈局

```
┌──────────────────────────────────────────┐
│  Nav                                     │
├──────────────────────────────────────────┤
│                                          │
│         ( 漸層光暈背景 )                  │
│                                          │
│              ♪  ♫  ♬                     │
│                                          │
│         404                              │
│                                          │
│    這首歌我們的歌單裡沒有                  │
│                                          │
│    看起來你迷路了，                        │
│    但別擔心，好音樂會帶你回家。             │
│                                          │
│    [ 🏠 回到首頁 ]    [ 🎵 我的檔案 ]     │
│                                          │
│                                          │
└──────────────────────────────────────────┘
```

#### Tailwind 實作

```tsx
// app/not-found.tsx
export default function NotFound() {
  return (
    <div className="min-h-screen bg-base text-slate-50 flex flex-col">
      <NavBar />

      <main className="flex-1 flex items-center justify-center relative">
        {/* 背景光暈 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 40%, rgba(139, 92, 246, 0.12), transparent 70%)',
          }}
        />

        <div className="relative z-10 text-center px-4 max-w-lg">
          {/* 音符裝飾 */}
          <div className="flex justify-center gap-3 mb-8">
            <Music
              className="w-6 h-6 text-violet-400/40 animate-float"
              style={{ animationDelay: '0s' }}
            />
            <Music
              className="w-8 h-8 text-violet-400/60 animate-float"
              style={{ animationDelay: '0.5s' }}
            />
            <Music
              className="w-6 h-6 text-pink-400/40 animate-float"
              style={{ animationDelay: '1s' }}
            />
          </div>

          {/* 404 數字 */}
          <h1 className="font-mono text-8xl md:text-9xl font-bold bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent mb-4">
            404
          </h1>

          {/* 主標題 */}
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-3">
            這首歌我們的歌單裡沒有
          </h2>

          {/* 副文字 */}
          <p className="text-slate-400 text-lg mb-10 leading-relaxed">
            看起來你迷路了，
            <br />
            但別擔心，好音樂會帶你回家。
          </p>

          {/* CTA 按鈕 */}
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="primary" href="/">
              回到首頁
            </Button>
            <Button variant="secondary" href="/dashboard">
              我的檔案
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
```

#### 備選文案

可隨機顯示增加趣味：

| 主標題                 | 副標題                                       |
| ---------------------- | -------------------------------------------- |
| 這首歌我們的歌單裡沒有 | 看起來你迷路了，但別擔心，好音樂會帶你回家。 |
| 找不到這個頻率         | 這個頁面可能已經被 shuffle 到別的地方了。    |
| 播放清單已結束         | 你已經走到宇宙的盡頭了，是時候倒帶回去。     |

---

### 3.2 通用錯誤頁面 (`app/error.tsx`)

#### 佈局

```
┌──────────────────────────────────────────┐
│  Nav                                     │
├──────────────────────────────────────────┤
│                                          │
│         ( 紅/橘色調光暈 )                 │
│                                          │
│              ⚡                           │
│                                          │
│         哎呀，出了點問題                   │
│                                          │
│    音樂沒有停，只是暫時跳針了。             │
│    請再試一次，或回到首頁重新開始。          │
│                                          │
│    [ 🔄 重新嘗試 ]    [ 🏠 回到首頁 ]     │
│                                          │
└──────────────────────────────────────────┘
```

#### Tailwind 實作

```tsx
// app/error.tsx
'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen bg-base text-slate-50 flex flex-col">
      <NavBar />

      <main className="flex-1 flex items-center justify-center relative">
        {/* 橘紅色調光暈 — 區別於 404 的紫色調 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 40%, rgba(245, 158, 11, 0.1), transparent 70%)',
          }}
        />

        <div className="relative z-10 text-center px-4 max-w-lg">
          {/* 圖示 */}
          <div className="w-16 h-16 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto mb-8">
            <AlertTriangle className="w-8 h-8 text-amber-400" />
          </div>

          <h1 className="font-display text-2xl md:text-3xl font-bold mb-3">
            哎呀，出了點問題
          </h1>

          <p className="text-slate-400 text-lg mb-10 leading-relaxed">
            音樂沒有停，只是暫時跳針了。
            <br />
            請再試一次，或回到首頁重新開始。
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="primary" onClick={() => reset()}>
              重新嘗試
            </Button>
            <Button variant="secondary" href="/">
              回到首頁
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
```

#### 設計要點

- 錯誤頁使用**暖色光暈**（amber），和 404 的紫色光暈做區隔
- 圖示使用 Lucide 的 `AlertTriangle`，配 amber 色系
- 文案保持輕鬆語氣，不讓使用者感到焦慮
- 「重新嘗試」使用 primary button（主要 CTA），「回到首頁」用 secondary

---

## 4. Loading 狀態設計

### 4.1 Skeleton 基礎樣式

所有骨架屏使用統一的脈衝效果：

```
基底 class: "bg-surface animate-pulse rounded-xl"
```

骨架色：`bg-surface`（#1A1A2E）搭配 `animate-pulse`，在深色背景上產生微妙的明暗閃爍。

### 4.2 各頁面 Loading 狀態

#### Dashboard Loading

```tsx
// app/dashboard/loading.tsx
export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-base text-slate-50">
      <NavBar />
      <main className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-8 space-y-8">
        {/* Profile Header Skeleton */}
        <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-surface-hover animate-pulse" />
            <div className="space-y-3 flex-1">
              <div className="h-7 w-48 bg-surface-hover animate-pulse rounded-lg" />
              <div className="h-4 w-32 bg-surface-hover animate-pulse rounded-lg" />
            </div>
          </div>
        </div>

        {/* Time Range Tabs Skeleton */}
        <div className="flex gap-1 bg-surface rounded-xl p-1 w-fit">
          <div className="h-9 w-16 bg-surface-hover animate-pulse rounded-lg" />
          <div className="h-9 w-20 bg-surface-hover animate-pulse rounded-lg" />
          <div className="h-9 w-24 bg-surface-hover animate-pulse rounded-lg" />
        </div>

        {/* Two Column Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Artists Skeleton */}
          <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8">
            <div className="h-6 w-32 bg-surface-hover animate-pulse rounded-lg mb-6" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-2xl border border-border-glow"
                >
                  <div className="w-14 h-14 rounded-xl bg-surface-hover animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-36 bg-surface-hover animate-pulse rounded-lg" />
                    <div className="h-3 w-24 bg-surface-hover animate-pulse rounded-lg" />
                  </div>
                  <div className="h-5 w-8 bg-surface-hover animate-pulse rounded-lg" />
                </div>
              ))}
            </div>
          </div>

          {/* Top Tracks Skeleton */}
          <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8">
            <div className="h-6 w-32 bg-surface-hover animate-pulse rounded-lg mb-6" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-2xl border border-border-glow"
                >
                  <div className="h-5 w-8 bg-surface-hover animate-pulse rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-40 bg-surface-hover animate-pulse rounded-lg" />
                    <div className="h-3 w-28 bg-surface-hover animate-pulse rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Genre Skeleton */}
        <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8">
          <div className="h-6 w-28 bg-surface-hover animate-pulse rounded-lg mb-6" />
          <div className="flex flex-wrap gap-2 mb-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-7 w-20 bg-surface-hover animate-pulse rounded-lg"
              />
            ))}
          </div>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between">
                  <div className="h-4 w-24 bg-surface-hover animate-pulse rounded-lg" />
                  <div className="h-4 w-10 bg-surface-hover animate-pulse rounded-lg" />
                </div>
                <div className="h-2 bg-surface-hover animate-pulse rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Radar Chart Skeleton */}
        <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8">
          <div className="h-6 w-28 bg-surface-hover animate-pulse rounded-lg mb-6" />
          <div className="h-[300px] bg-surface-hover animate-pulse rounded-xl" />
        </div>
      </main>
    </div>
  )
}
```

#### Match Page Loading

```tsx
// app/match/loading.tsx
export default function MatchLoading() {
  return (
    <div className="min-h-screen bg-base text-slate-50">
      <NavBar />
      <main className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Comparison Header + Score Skeleton */}
        <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8 text-center">
          <div className="flex justify-center items-center gap-6 md:gap-10 mb-8">
            <div className="text-center space-y-2">
              <div className="w-20 h-20 rounded-full bg-surface-hover animate-pulse mx-auto" />
              <div className="h-4 w-16 bg-surface-hover animate-pulse rounded-lg mx-auto" />
            </div>
            <div className="h-8 w-10 bg-surface-hover animate-pulse rounded-lg" />
            <div className="text-center space-y-2">
              <div className="w-20 h-20 rounded-full bg-surface-hover animate-pulse mx-auto" />
              <div className="h-4 w-16 bg-surface-hover animate-pulse rounded-lg mx-auto" />
            </div>
          </div>
          {/* Score circle skeleton */}
          <div className="w-[280px] h-[280px] rounded-full border-8 border-surface-hover animate-pulse mx-auto" />
          <div className="h-5 w-48 bg-surface-hover animate-pulse rounded-lg mx-auto mt-4" />
        </div>

        {/* Breakdown Skeleton */}
        <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8">
          <div className="h-6 w-24 bg-surface-hover animate-pulse rounded-lg mb-6" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 w-28 bg-surface-hover animate-pulse rounded-lg" />
                  <div className="h-4 w-10 bg-surface-hover animate-pulse rounded-lg" />
                </div>
                <div className="h-3 bg-surface-hover animate-pulse rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Common Interests Skeleton */}
        <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8">
          <div className="h-6 w-24 bg-surface-hover animate-pulse rounded-lg mb-6" />
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border-glow"
              >
                <div className="w-4 h-4 bg-surface-hover animate-pulse rounded" />
                <div className="h-4 w-20 bg-surface-hover animate-pulse rounded-lg" />
              </div>
            ))}
          </div>
        </div>

        {/* Radar Skeleton */}
        <div className="bg-surface rounded-2xl border border-border-glow p-6 md:p-8">
          <div className="h-6 w-28 bg-surface-hover animate-pulse rounded-lg mb-6" />
          <div className="h-[300px] bg-surface-hover animate-pulse rounded-xl" />
        </div>
      </main>
    </div>
  )
}
```

### 4.3 元件級 Loading 狀態

#### Inline Spinner

用於按鈕提交、資料切換等短暫等待：

```html
<!-- 小型 spinner，用於按鈕內或小區塊 -->
<div
  class="w-5 h-5 rounded-full border-2 border-violet-500 border-t-transparent animate-spin"
/>

<!-- 中型 spinner，用於頁面級載入 -->
<div
  class="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin"
/>
```

設計要點：

- 使用 `border-violet-500 border-t-transparent` 產生缺口圓環效果
- 搭配 `animate-spin` 旋轉
- 顏色統一使用品牌紫色

#### 音符彈跳 Loader

用於全頁載入（如 OAuth callback）：

```html
<div class="flex justify-center gap-2">
  <Music
    class="w-8 h-8 text-violet-400 animate-bounce"
    style="animation-delay: 0ms"
  />
  <Music
    class="w-8 h-8 text-violet-400 animate-bounce"
    style="animation-delay: 200ms"
  />
  <Music
    class="w-8 h-8 text-violet-400 animate-bounce"
    style="animation-delay: 400ms"
  />
</div>
```

### 4.4 Loading 狀態使用指引

| 場景             | 使用哪種 Loading              | 說明                              |
| ---------------- | ----------------------------- | --------------------------------- |
| Next.js 路由切換 | Skeleton（`loading.tsx`）     | 使用 Suspense boundary，自動顯示  |
| OAuth 分析中     | 音符彈跳 + 進度條             | 已實作於 `auth/callback/page.tsx` |
| 時間範圍切換     | Inline Spinner 覆蓋內容       | 短暫操作，0.5-2 秒                |
| 按鈕提交中       | 按鈕內 Spinner 替換文字       | 防止重複點擊                      |
| 圖片載入         | `next/image` blur placeholder | 使用模糊佔位圖                    |
| 初次認證檢查     | 中型 Spinner 全頁置中         | 已實作於 dashboard                |

### 4.5 過渡效果

Skeleton → 實際內容的過渡：

```css
/* 建議在載入完成時加入淡入效果 */
.fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

或使用 Framer Motion：

```tsx
<motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3, ease: 'easeOut' }}
>
  {/* 實際內容 */}
</motion.div>
```

---

## 5. 檔案結構總覽

```
public/
├── favicon.svg
├── favicon-16x16.png
├── favicon-32x32.png
├── apple-touch-icon.png
├── android-chrome-192x192.png
├── android-chrome-512x512.png
└── og-default.png          ← 預設 OG Image（靜態）

app/
├── api/og/route.tsx         ← 動態 OG Image 生成
├── not-found.tsx            ← 404 頁面
├── error.tsx                ← 通用錯誤頁面
├── dashboard/
│   └── loading.tsx          ← Dashboard Skeleton
└── match/
    └── loading.tsx          ← Match Skeleton
```
