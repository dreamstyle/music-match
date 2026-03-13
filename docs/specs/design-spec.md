# MusicMatch - UI/UX 設計規範

> 音樂品味配對網站的完整設計系統與頁面規範

---

## 1. 設計理念

### 品牌精神

MusicMatch 是一個讓人探索、比較、分享音樂品味的社交平台。設計風格追求：

- **沉浸感** — 深色主題讓視覺焦點集中在內容上，如同身處音樂演唱會
- **活力感** — 霓虹漸層與動態效果傳達音樂的能量與律動
- **社交感** — 友善、有趣的互動設計，讓人想截圖分享給朋友
- **簡潔感** — 清晰的資訊架構，讓複雜的數據分析變得直覺易懂

### 設計關鍵字

`Neon` `Vibrant` `Immersive` `Playful` `Shareable` `Dark Mode`

---

## 2. 配色方案

### 主色 (Primary Colors)

| 用途   | 色名            | 色碼      | Tailwind Token |
| ------ | --------------- | --------- | -------------- |
| 主色   | Electric Violet | `#8B5CF6` | `violet-500`   |
| 主色亮 | Light Violet    | `#A78BFA` | `violet-400`   |
| 主色暗 | Deep Violet     | `#7C3AED` | `violet-600`   |

### 輔助色 (Secondary Colors)

| 用途     | 色名       | 色碼      | Tailwind Token |
| -------- | ---------- | --------- | -------------- |
| 輔助色   | Hot Pink   | `#EC4899` | `pink-500`     |
| 輔助色亮 | Light Pink | `#F472B6` | `pink-400`     |
| 強調色   | Cyan       | `#06B6D4` | `cyan-500`     |
| 成功色   | Emerald    | `#10B981` | `emerald-500`  |
| 警告色   | Amber      | `#F59E0B` | `amber-500`    |
| 錯誤色   | Red        | `#EF4444` | `red-500`      |

### 漸層色 (Gradients)

```css
/* 主要漸層 — 用於 CTA 按鈕、重要標題、分數顯示 */
--gradient-primary: linear-gradient(135deg, #8b5cf6, #ec4899);
/* Tailwind: bg-gradient-to-br from-violet-500 to-pink-500 */

/* 次要漸層 — 用於卡片邊框、裝飾元素 */
--gradient-secondary: linear-gradient(135deg, #06b6d4, #8b5cf6);
/* Tailwind: bg-gradient-to-br from-cyan-500 to-violet-500 */

/* 暖色漸層 — 用於高相似度、熱門內容 */
--gradient-warm: linear-gradient(135deg, #f59e0b, #ec4899);
/* Tailwind: bg-gradient-to-br from-amber-500 to-pink-500 */

/* 冷色漸層 — 用於低相似度、背景裝飾 */
--gradient-cool: linear-gradient(135deg, #06b6d4, #3b82f6);
/* Tailwind: bg-gradient-to-br from-cyan-500 to-blue-500 */

/* 背景漸層 — 頁面底部 subtle 光暈效果 */
--gradient-bg-glow: radial-gradient(
  ellipse at 50% 0%,
  rgba(139, 92, 246, 0.15),
  transparent 70%
);
```

### 背景色 (Background Colors)

| 用途              | 色碼                      | Tailwind Token           |
| ----------------- | ------------------------- | ------------------------ |
| 頁面背景          | `#0F0F1A`                 | 自訂 `bg-base`           |
| 卡片背景          | `#1A1A2E`                 | 自訂 `bg-surface`        |
| 卡片背景（hover） | `#252540`                 | 自訂 `bg-surface-hover`  |
| 浮層背景          | `#16162A`                 | 自訂 `bg-overlay`        |
| 邊框色            | `rgba(139, 92, 246, 0.2)` | 自訂 `border-glow`       |
| 邊框色（hover）   | `rgba(139, 92, 246, 0.4)` | 自訂 `border-glow-hover` |

### 文字色 (Text Colors)

| 用途     | 色碼      | Tailwind Token |
| -------- | --------- | -------------- |
| 主文字   | `#F8FAFC` | `slate-50`     |
| 次文字   | `#94A3B8` | `slate-400`    |
| 弱化文字 | `#64748B` | `slate-500`    |
| 連結文字 | `#A78BFA` | `violet-400`   |

### Tailwind 自訂配置

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        base: '#0F0F1A',
        surface: '#1A1A2E',
        'surface-hover': '#252540',
        overlay: '#16162A',
      },
      borderColor: {
        glow: 'rgba(139, 92, 246, 0.2)',
        'glow-hover': 'rgba(139, 92, 246, 0.4)',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #8B5CF6, #EC4899)',
        'gradient-secondary': 'linear-gradient(135deg, #06B6D4, #8B5CF6)',
        'gradient-warm': 'linear-gradient(135deg, #F59E0B, #EC4899)',
        'gradient-cool': 'linear-gradient(135deg, #06B6D4, #3B82F6)',
        'glow-violet':
          'radial-gradient(ellipse at 50% 0%, rgba(139, 92, 246, 0.15), transparent 70%)',
        'glow-pink':
          'radial-gradient(ellipse at 50% 100%, rgba(236, 72, 153, 0.1), transparent 70%)',
      },
      boxShadow: {
        'neon-violet': '0 0 20px rgba(139, 92, 246, 0.3)',
        'neon-pink': '0 0 20px rgba(236, 72, 153, 0.3)',
        'neon-cyan': '0 0 20px rgba(6, 182, 212, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        glow: 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(139, 92, 246, 0.6)' },
        },
      },
    },
  },
}
```

---

## 3. 字型系統 (Typography)

### 字型選擇

| 用途      | 字型                        | CSS Variable     | 備註                                           |
| --------- | --------------------------- | ---------------- | ---------------------------------------------- |
| 標題      | **Urbanist** (700, 800)     | `--font-display` | Google Fonts，幾何圓潤，現代活潑，高辨識度     |
| 內文      | **DM Sans** (400, 500, 600) | `--font-sans`    | Google Fonts，高可讀性，人文無襯線             |
| 數據/強調 | **Outfit** (700)            | `--font-mono`    | Google Fonts，幾何等寬感，適合大數字和標籤展示 |

### 字型大小 (Type Scale)

使用 Tailwind 預設尺寸，額外定義展示用大字：

| 層級    | 用途               | Tailwind Class          | 大小        |
| ------- | ------------------ | ----------------------- | ----------- |
| Display | 相似度分數、大標題 | `text-7xl` / `text-8xl` | 72px / 96px |
| H1      | 頁面標題           | `text-4xl md:text-5xl`  | 36px / 48px |
| H2      | 區塊標題           | `text-2xl md:text-3xl`  | 24px / 30px |
| H3      | 卡片標題           | `text-xl`               | 20px        |
| Body    | 內文               | `text-base`             | 16px        |
| Small   | 說明文字           | `text-sm`               | 14px        |
| Caption | 標籤、時間戳       | `text-xs`               | 12px        |

### 字型配置

```ts
// app/layout.tsx — 使用 next/font/google 載入
import { Urbanist, DM_Sans, Outfit } from 'next/font/google'

const urbanist = Urbanist({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['700', '800'],
})
const dmSans = DM_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})
const outfit = Outfit({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['700'],
})
```

```css
/* globals.css @theme 區塊 */
--font-display: 'Urbanist', sans-serif;
--font-sans: 'DM Sans', sans-serif;
--font-mono: 'Outfit', sans-serif;
```

---

## 4. 間距與佈局系統 (Spacing & Layout)

### 間距 Token

使用 Tailwind 預設的 4px 基準間距系統：

| 用途             | Tailwind Class             | 數值               |
| ---------------- | -------------------------- | ------------------ |
| 元素內間距（小） | `p-3`                      | 12px               |
| 元素內間距（中） | `p-4` / `p-6`              | 16px / 24px        |
| 元素內間距（大） | `p-8`                      | 32px               |
| 卡片內間距       | `p-6 md:p-8`               | 24px / 32px        |
| 區塊間距         | `space-y-8` / `space-y-12` | 32px / 48px        |
| 頁面水平邊距     | `px-4 md:px-8 lg:px-16`    | 16px / 32px / 64px |
| 頁面最大寬度     | `max-w-7xl mx-auto`        | 1280px             |

### 圓角 (Border Radius)

| 用途   | Tailwind Class |
| ------ | -------------- |
| 按鈕   | `rounded-full` |
| 卡片   | `rounded-2xl`  |
| 輸入框 | `rounded-xl`   |
| 小徽章 | `rounded-lg`   |
| 頭像   | `rounded-full` |

### 響應式斷點

遵循 Tailwind 預設斷點，採 mobile-first 設計：

| 斷點          | 前綴  | 最小寬度 |
| ------------- | ----- | -------- |
| Mobile        | 無    | 0px      |
| Tablet        | `md:` | 768px    |
| Desktop       | `lg:` | 1024px   |
| Large Desktop | `xl:` | 1280px   |

---

## 5. 元件系統 (Component Library)

### 按鈕 (Buttons)

#### Primary Button — CTA

```html
<button
  class="
  bg-gradient-primary text-white font-semibold
  px-8 py-3 rounded-full
  shadow-neon-violet hover:shadow-neon-pink
  transition-all duration-300
  hover:scale-105 active:scale-95
  text-base
"
>
  用 Spotify 登入
</button>
```

#### Secondary Button — 輔助操作

```html
<button
  class="
  bg-transparent border border-glow text-violet-400
  px-6 py-2.5 rounded-full
  hover:border-glow-hover hover:bg-violet-500/10
  transition-all duration-300
  text-sm font-medium
"
>
  了解更多
</button>
```

#### Ghost Button — 低重要性操作

```html
<button
  class="
  text-slate-400 hover:text-slate-50
  px-4 py-2 rounded-lg
  hover:bg-white/5
  transition-all duration-200
  text-sm
"
>
  略過
</button>
```

### 卡片 (Cards)

#### 標準卡片

```html
<div
  class="
  bg-surface rounded-2xl
  border border-glow
  p-6 md:p-8
  hover:border-glow-hover hover:shadow-neon-violet
  transition-all duration-300
"
>
  <!-- 內容 -->
</div>
```

#### 玻璃態卡片 (Glassmorphism) — 用於浮層、模態

```html
<div
  class="
  bg-surface/80 backdrop-blur-xl rounded-2xl
  border border-white/10
  p-6
  shadow-2xl
"
>
  <!-- 內容 -->
</div>
```

### 藝人/曲目卡片

```html
<div
  class="
  group bg-surface rounded-2xl
  border border-glow
  p-4 flex items-center gap-4
  hover:border-glow-hover hover:bg-surface-hover
  transition-all duration-300
  cursor-pointer
"
>
  <img class="w-14 h-14 rounded-xl object-cover" src="..." alt="..." />
  <div class="flex-1 min-w-0">
    <p class="text-slate-50 font-medium truncate">藝人名稱</p>
    <p class="text-slate-400 text-sm truncate">類型標籤</p>
  </div>
  <span class="text-violet-400 font-mono text-lg font-bold">#1</span>
</div>
```

### 標籤 / 徽章 (Tags / Badges)

```html
<!-- Genre 標籤 — 加上 capitalize 讓英文 genre 首字母大寫 -->
<span
  class="
  inline-flex items-center
  px-3 py-1 rounded-lg
  bg-violet-500/15 text-violet-300
  text-xs font-medium
  border border-violet-500/20
  capitalize
"
>
  indie pop
</span>
<!-- 渲染結果：Indie Pop -->

<!-- 相似度徽章 -->
<span
  class="
  inline-flex items-center
  px-4 py-1.5 rounded-full
  bg-gradient-primary text-white
  text-sm font-bold
  shadow-neon-violet
"
>
  87% Match
</span>

<!-- 品味人格徽章 — 用於 Profile Header -->
<span
  class="
  inline-flex items-center
  px-4 py-1.5 rounded-full
  bg-linear-to-br from-violet-500 to-pink-500
  text-white text-sm font-bold
  shadow-[0_0_20px_rgba(139,92,246,0.3)]
"
>
  Trailblazer
</span>
```

### Tooltip

用於 genre 標籤的中文翻譯提示、以及其他需要補充說明的元素。

```html
<!-- Tooltip 浮層 -->
<span
  class="
  max-w-48 px-3 py-1.5 rounded-lg
  bg-surface-hover border border-violet-500/30
  text-slate-200 text-xs font-medium text-center whitespace-nowrap
  shadow-lg shadow-black/40
"
>
  獨立流行
  <!-- Arrow (6x6 CSS triangle，色彩對齊 surface-hover) -->
</span>
```

**設計要點**：

- 背景用 `bg-surface-hover` (#252540) 而非 `bg-overlay`，因為 overlay 和 surface 色差太小（僅 4 RGB）無法區分
- 邊框 `violet-500/30` 比 genre tag 的 `/20` 稍亮，符合浮層需要更強邊界感
- 文字用 `text-slate-200`（中性色），和 tag 的 `text-violet-300` 區分角色（提示 vs 標籤）
- 支援 `placement="top"` / `"bottom"`
- 300ms hover delay 防止誤觸
- 觸控模式：tap toggle 開關，點擊外部關閉
- 鍵盤：focus 顯示，Escape 關閉
- `aria-describedby` + `role="tooltip"` 確保無障礙
- `motion-reduce:animate-none` 尊重動畫偏好

### 分數展示 (Score Display)

```html
<!-- 大型相似度分數 -->
<div class="text-center">
  <span
    class="
    font-mono text-8xl font-bold
    bg-gradient-primary bg-clip-text text-transparent
    drop-shadow-lg
  "
  >
    87
  </span>
  <span
    class="
    font-mono text-4xl font-bold text-violet-400
  "
    >%</span
  >
  <p class="text-slate-400 mt-2 text-lg">音樂品味相似度</p>
</div>
```

---

## 6. 頁面設計

### 6.1 Landing Page — 首頁

**目標**：吸引使用者注意，快速理解產品價值，引導登入。

#### 整體結構

```
┌──────────────────────────────────────────┐
│  Navigation Bar                          │
│  Logo            [用 Spotify 登入]       │
├──────────────────────────────────────────┤
│                                          │
│        ✦ Hero Section ✦                  │
│                                          │
│     你的音樂品味，                         │
│     有多獨特？                            │
│                                          │
│     探索你的聽歌 DNA，                     │
│     跟朋友比較音樂品味                     │
│                                          │
│     [ 🎵 用 Spotify 登入 ]               │
│                                          │
│     (浮動的專輯封面裝飾)                   │
│                                          │
├──────────────────────────────────────────┤
│                                          │
│        How It Works (3 步驟)              │
│                                          │
│   ┌──────┐  ┌──────┐  ┌──────┐          │
│   │ 1.   │  │ 2.   │  │ 3.   │          │
│   │ 連結  │  │ 分析  │  │ 比較  │          │
│   │Spotify│  │品味   │  │分享   │          │
│   └──────┘  └──────┘  └──────┘          │
│                                          │
├──────────────────────────────────────────┤
│                                          │
│        Preview Section                    │
│   (展示品味比較結果的 mockup 截圖)         │
│                                          │
├──────────────────────────────────────────┤
│                                          │
│   Footer CTA                             │
│   準備好了嗎？  [ 開始探索 ]              │
│                                          │
└──────────────────────────────────────────┘
```

#### 設計細節

- **Navigation Bar**
  - 固定在頂部，`sticky top-0 z-50`
  - 背景：`bg-base/80 backdrop-blur-lg border-b border-white/5`
  - Logo 在左，CTA 按鈕在右
  - 高度：`h-16`

- **Hero Section**
  - 全螢幕高度 `min-h-screen` 置中排列
  - 背景使用 `bg-glow-violet` 搭配微弱粒子動畫
  - 主標題用 `font-display text-5xl md:text-7xl font-extrabold`
  - 主標題加漸層文字效果 `bg-gradient-primary bg-clip-text text-transparent`
  - 副標題 `text-slate-400 text-lg md:text-xl max-w-md mx-auto`
  - 浮動專輯封面：3~5 張專輯封面以不同角度、大小散落在標題周圍
  - 專輯封面帶 `animate-float` 效果，各自有不同的 `animation-delay`
  - CTA 按鈕加 Spotify 圖示，帶有脈衝光暈效果

- **How It Works**
  - 三欄並排（mobile 改為垂直堆疊）
  - 每步驟用數字圓圈 + 圖示 + 簡短說明
  - 數字圓圈帶漸層邊框
  - 步驟間有虛線連接（mobile 改為垂直線）

- **Preview Section**
  - 展示一張品味比較結果的 mockup
  - 帶斜角透視效果 `transform perspective-1000 rotateY(-5deg)`
  - hover 時回正，增加互動感

- **Footer CTA**
  - 深色背景搭配漸層光暈
  - 再次放置 CTA 按鈕

#### 動畫

- Hero 文字從下方淡入 `animate: fadeInUp 0.8s ease-out`
- 專輯封面持續浮動 `animate-float`
- CTA 按鈕光暈脈動 `animate-glow`
- 步驟卡片滾動進入視野時依次淡入（使用 Intersection Observer）

---

### 6.2 Spotify 登入流程

**目標**：讓使用者安心授權，流程順暢。

#### 流程

```
[使用者點擊 CTA]
       ↓
[跳轉 Spotify OAuth 授權頁面]
       ↓
[使用者同意授權]
       ↓
[Callback → 顯示載入動畫]
       ↓
[分析完成 → 跳轉個人音樂檔案]
```

#### 載入動畫頁面

```
┌──────────────────────────────────────────┐
│                                          │
│                                          │
│           ♪ ♫ ♬                          │
│                                          │
│      正在分析你的音樂品味...               │
│                                          │
│      ████████████░░░░ 67%                │
│                                          │
│      「正在讀取你的 Top Artists...」       │
│                                          │
│                                          │
└──────────────────────────────────────────┘
```

- 全螢幕置中
- 音符圖示帶有彈跳動畫
- 進度條使用漸層色 `bg-gradient-primary`
- 下方文字每 2 秒切換：
  - 「正在讀取你的 Top Artists...」
  - 「分析你的音樂類型偏好...」
  - 「計算你的獨特品味指數...」
  - 「即將完成！」

---

### 6.3 個人音樂檔案 (My Music Profile)

**目標**：讓使用者看到自己的音樂品味分析，驚喜又有趣。

#### 頁面結構

```
┌──────────────────────────────────────────┐
│  Nav: Logo   [我的檔案] [比較] [登出]     │
├──────────────────────────────────────────┤
│                                          │
│  ┌──────────────────────────────────┐    │
│  │  Profile Header                   │    │
│  │  ┌─────┐                         │    │
│  │  │ Avatar │  Nate 的音樂品味       │    │
│  │  └─────┘  「Eclectic Explorer」    │    │
│  │           已分析 2,847 首歌        │    │
│  └──────────────────────────────────┘    │
│                                          │
│  ┌─ 時間範圍 Tab ─────────────────┐      │
│  │ [4 週]  [6 個月]  [全部時間]    │      │
│  └────────────────────────────────┘      │
│                                          │
│  ┌─ Top Artists ──────────────────┐      │
│  │                                │      │
│  │  #1 ┌──┐ Radiohead            │      │
│  │     └──┘ Alternative Rock      │      │
│  │  #2 ┌──┐ Tame Impala          │      │
│  │     └──┘ Psychedelic Pop       │      │
│  │  #3 ┌──┐ 落日飛車              │      │
│  │     └──┘ Indie Pop             │      │
│  │  ...                           │      │
│  └────────────────────────────────┘      │
│                                          │
│  ┌─ Top Tracks ──────────────────┐       │
│  │  類似 Artists 的排版            │       │
│  │  但帶有 30 秒預覽播放按鈕       │       │
│  └────────────────────────────────┘      │
│                                          │
│  ┌─ Genre 分布 ──────────────────┐       │
│  │                                │       │
│  │  ┌──────────────────────┐     │       │
│  │  │   泡泡圖 / 樹狀圖     │     │       │
│  │  │   (Bubble Chart)      │     │       │
│  │  │                       │     │       │
│  │  └──────────────────────┘     │       │
│  │                                │       │
│  │  indie pop ████████ 32%       │       │
│  │  alt rock  ██████ 24%         │       │
│  │  dream pop ████ 16%           │       │
│  │  ...                          │       │
│  └────────────────────────────────┘      │
│                                          │
│  ┌─────────────────────────────────┐     │
│  │  🔗 分享我的音樂檔案            │     │
│  │  [ 產生比較連結 ]                │     │
│  └─────────────────────────────────┘     │
│                                          │
└──────────────────────────────────────────┘
```

#### 設計細節

- **Profile Header**
  - Spotify 大頭照圓形裁切 `rounded-full w-20 h-20 border-2 border-violet-500`
  - 品味人格標籤（根據聆聽習慣自動產生），如「Eclectic Explorer」「Nostalgia Buff」「Mainstream Maven」
  - 標籤使用漸層背景徽章

- **時間範圍 Tab**
  - 三個選項：近 4 週 / 近 6 個月 / 全部時間
  - 選中狀態帶底部漸層線
  - 切換時內容帶淡入動畫

- **Top Artists (Top 10)**
  - 列表卡片式排列
  - 排名數字用 `font-mono text-violet-400`
  - 藝人照片 `rounded-xl w-14 h-14 object-cover`
  - hover 時照片輕微放大、卡片發光

- **Top Tracks (Top 10)**
  - 類似 Artists 排版
  - 額外加上 30 秒預覽播放按鈕（圓形，play/pause 圖示）
  - 播放時按鈕帶有音波動畫效果

- **Genre 分布**
  - 主視覺：互動式泡泡圖（Bubble Chart），每個泡泡大小代表佔比，顏色從漸層取色
  - 輔助：橫向長條圖顯示百分比
  - 長條使用漸層色填充
  - 各類型標籤使用對應的標籤元件

- **分享區塊**
  - 點擊產生唯一的比較連結
  - 複製連結按鈕帶有複製成功的 toast 提示

---

### 6.4 品味比較結果 (Taste Comparison)

**目標**：視覺化呈現兩人的音樂品味異同，產生驚喜與話題。這是最核心的分享頁面。

#### 頁面結構

```
┌──────────────────────────────────────────┐
│  Nav                                     │
├──────────────────────────────────────────┤
│                                          │
│  ┌──────────────────────────────────┐    │
│  │       Comparison Header           │    │
│  │                                   │    │
│  │  ┌─────┐           ┌─────┐       │    │
│  │  │ 👤A │    VS     │ 👤B │       │    │
│  │  └─────┘           └─────┘       │    │
│  │  Nate              Alice          │    │
│  │                                   │    │
│  └──────────────────────────────────┘    │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │     ★ 相似度分數 ★                │    │
│  │                                   │    │
│  │           ╭──────╮               │    │
│  │          │  87%  │               │    │
│  │           ╰──────╯               │    │
│  │     「你們根本是音樂靈魂伴侶！」   │    │
│  │                                   │    │
│  │  ┌──────────────────────────┐    │    │
│  │  │  圓環進度動畫              │    │    │
│  │  └──────────────────────────┘    │    │
│  └──────────────────────────────────┘    │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │     🎸 共同愛好                   │    │
│  │                                   │    │
│  │  共同 Artists:                    │    │
│  │  ┌──┐ ┌──┐ ┌──┐ ┌──┐           │    │
│  │  │  │ │  │ │  │ │  │           │    │
│  │  └──┘ └──┘ └──┘ └──┘           │    │
│  │  Radiohead, Tame Impala...       │    │
│  │                                   │    │
│  │  共同 Tracks:                    │    │
│  │  ♪ Creep - Radiohead             │    │
│  │  ♪ Let It Happen - Tame Impala   │    │
│  │                                   │    │
│  │  共同 Genres:                    │    │
│  │  [indie pop] [alt rock] [dream]  │    │
│  └──────────────────────────────────┘    │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │     📊 風格雷達圖                 │    │
│  │                                   │    │
│  │     ┌──────────────────┐         │    │
│  │     │                  │         │    │
│  │     │   Radar Chart    │         │    │
│  │     │   (4 維度)       │         │    │
│  │     │   A: 紫色        │         │    │
│  │     │   B: 粉色        │         │    │
│  │     │                  │         │    │
│  │     └──────────────────┘         │    │
│  │                                   │    │
│  │  維度：流行度 / 探索度 /          │    │
│  │        主流性 / 新鮮度            │    │
│  └──────────────────────────────────┘    │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │     🎵 各自獨特品味               │    │
│  │                                   │    │
│  │  ┌─────────┐  ┌─────────┐       │    │
│  │  │ Nate的   │  │ Alice的  │       │    │
│  │  │ 獨特品味 │  │ 獨特品味  │       │    │
│  │  │          │  │          │       │    │
│  │  │ post-punk│  │ k-pop    │       │    │
│  │  │ shoegaze │  │ city pop │       │    │
│  │  └─────────┘  └─────────┘       │    │
│  └──────────────────────────────────┘    │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │  [ 📸 儲存結果圖片 ]              │    │
│  │  [ 🔗 分享連結 ]                  │    │
│  │  [ 🔄 跟其他人比較 ]              │    │
│  └──────────────────────────────────┘    │
│                                          │
└──────────────────────────────────────────┘
```

#### 設計細節

- **Comparison Header**
  - 兩個使用者大頭照左右對稱
  - 中間「VS」文字用漸層色，帶有能量脈動動畫
  - 兩張頭像之間有光線連接效果（CSS 漸層線）

- **相似度分數 — 核心亮點**
  - 超大字體 `font-mono text-8xl font-bold`
  - 使用 SVG 圓環動畫（Circular Progress），從 0% 動畫到實際分數
  - 圓環使用漸層色 `stroke: url(#gradient-primary)`
  - 根據分數顯示不同的趣味評語：
    - 90-100%：「你們根本是音樂靈魂伴侶！」
    - 70-89%：「品味超合拍，可以一起去音樂祭！」
    - 50-69%：「有交集但各有風格，互相推歌很適合！」
    - 30-49%：「品味南轅北轍，但這就是有趣的地方！」
    - 0-29%：「完全不同世界的人！來交換歌單吧！」
  - 分數數字入場動畫：數字從 0 跳動計數到最終值（countup animation）
  - 背景光暈效果隨分數變化顏色（高分暖色，低分冷色）

- **共同愛好**
  - 共同藝人用頭像網格展示，hover 顯示名字
  - 共同曲目列表，帶播放預覽按鈕
  - 共同類型用標籤排列

- **風格雷達圖 (Radar Chart)**
  - 四個維度：流行度 (Popularity) / 探索度 (Diversity) / 主流性 (Mainstream) / 新鮮度 (Freshness)
  - 使用者 A 用紫色 `#8B5CF6`，使用者 B 用粉色 `#EC4899`
  - 兩個多邊形疊加，交集部分半透明 (`fillOpacity={0.3}`)
  - 使用 Recharts `RadarChart` 繪製，`dynamic import` + `ssr: false`
  - 圖表進入視野時有展開動畫

- **各自獨特品味**
  - 左右兩欄並排（mobile 改為垂直堆疊）
  - 列出對方沒有、只屬於自己的特色 genre 和 artists
  - 帶有「推薦給對方」的按鈕概念（未來功能）

- **底部操作區**
  - 儲存結果圖片：使用 html2canvas 截取比較結果區塊，生成分享圖
  - 分享連結：複製到剪貼簿
  - 跟其他人比較：回到連結產生頁

---

### 6.5 分享結果卡片 (Shareable Card)

**目標**：產生一張適合在社群分享的圖片卡片，比例適合 Instagram Story 和一般貼文。

#### 卡片設計 — 社群貼文版 (1:1)

```
┌──────────────────────────────┐
│  ░░░░ 漸層背景 ░░░░░░░░░░░  │
│                              │
│      MusicMatch 🎵           │
│                              │
│  ┌─────┐        ┌─────┐     │
│  │ 👤A │   ⚡   │ 👤B │     │
│  └─────┘        └─────┘     │
│  Nate            Alice       │
│                              │
│        ┌──────────┐          │
│        │          │          │
│        │   87%    │          │
│        │          │          │
│        └──────────┘          │
│                              │
│   「品味超合拍！」             │
│                              │
│  共同最愛:                    │
│  Radiohead • Tame Impala     │
│  落日飛車                     │
│                              │
│  ── musicmatch.app ──        │
│                              │
└──────────────────────────────┘
```

#### 卡片設計 — Story 版 (9:16)

```
┌──────────────────┐
│  ░░ 漸層背景 ░░  │
│                  │
│   MusicMatch     │
│      🎵          │
│                  │
│  ┌────┐  ┌────┐  │
│  │ 👤A│  │ 👤B│  │
│  └────┘  └────┘  │
│  Nate    Alice   │
│                  │
│     ╭──────╮     │
│    │  87%  │     │
│     ╰──────╯     │
│                  │
│  品味超合拍！     │
│                  │
│  ┌────────────┐  │
│  │ 雷達圖     │  │
│  │ (小版)     │  │
│  └────────────┘  │
│                  │
│  共同最愛:       │
│  ♪ Radiohead    │
│  ♪ Tame Impala  │
│  ♪ 落日飛車     │
│                  │
│  musicmatch.app  │
│                  │
└──────────────────┘
```

#### 設計細節

- 背景使用深色搭配漸層光暈（不同分數區間用不同漸層）
- 確保文字對比度足夠（WCAG AA 標準）
- 圖片尺寸：
  - 社群貼文版：1080 x 1080px
  - Story 版：1080 x 1920px
- 品牌浮水印 `musicmatch.app` 在底部
- 使用 html2canvas 或 @vercel/og 動態生成

---

## 7. 互動動畫規範

### 全域過渡效果

| 屬性               | Duration | Easing              |
| ------------------ | -------- | ------------------- |
| 顏色、透明度       | 200ms    | `ease-out`          |
| Transform（hover） | 300ms    | `ease-out`          |
| 頁面切換           | 400ms    | `ease-in-out`       |
| 數據進場           | 600ms    | `ease-out`          |
| 分數計數           | 1500ms   | `ease-out` (custom) |

### 核心動畫

#### 1. 分數計數動畫 (Count Up)

```
效果：分數從 0 跳動計數到最終值
觸發：頁面載入 / 元素進入視野
時長：1.5s
緩動：ease-out（開始快，結束慢）
實作：requestAnimationFrame + easing function
```

#### 2. 圓環進度動畫 (Circular Progress)

```
效果：SVG 圓環從 0 度順時針繪製到目標角度
觸發：分數計數同步
時長：1.5s
緩動：ease-in-out
實作：SVG stroke-dasharray + stroke-dashoffset 動畫
```

#### 3. 雷達圖展開動畫

```
效果：多邊形從中心點向外展開到目標形狀
觸發：Intersection Observer（進入視野）
時長：800ms，使用者 B 延遲 200ms
緩動：ease-out with slight overshoot
```

#### 4. 列表依次進場

```
效果：列表項目從下方淡入，依次出現
觸發：Intersection Observer
時長：400ms / 項目
延遲：每個項目間隔 80ms
緩動：ease-out
Tailwind: transition-all duration-400
```

#### 5. 浮動專輯封面

```
效果：專輯封面緩慢上下浮動
觸發：持續播放
時長：6s 循環
緩動：ease-in-out
Tailwind: animate-float
```

#### 6. 光暈脈動

```
效果：元素的 box-shadow 在兩個強度間交替
觸發：持續播放（CTA 按鈕、重要元素）
時長：2s 循環
Tailwind: animate-glow
```

### 載入狀態

- 骨架屏（Skeleton）：使用 `bg-surface animate-pulse rounded-xl` 佔位
- 卡片載入：先顯示骨架，數據到達後淡入替換
- 全頁載入：音符彈跳動畫 + 進度條

---

## 8. 響應式設計策略

### Mobile-First 原則

所有樣式以 mobile 為基準，向上擴展。

### 各斷點調整

#### Mobile (< 768px)

- 導航列：簡化為 Logo + 漢堡選單（或底部 Tab）
- Hero：字體縮小至 `text-4xl`，專輯封面數量減少至 2 個
- 排名列表：全寬卡片垂直堆疊
- 雷達圖：全寬展示，下方放維度說明
- 比較頁 VS：改為上下排列
- 分享卡片：全寬展示

#### Tablet (768px - 1023px)

- 導航列：完整展示
- 排名列表：兩欄網格
- 比較頁：左右對稱排列恢復
- 雷達圖：限制最大寬度 `max-w-lg mx-auto`

#### Desktop (>= 1024px)

- 內容區域 `max-w-7xl mx-auto`
- 排名列表可展示為兩欄（Artists 左、Tracks 右）
- 比較頁充分利用水平空間
- 分享區塊可並排操作按鈕

### 觸控優化

- 按鈕最小點擊區域：44 x 44px
- 卡片間間距足夠（避免誤觸）
- 滑動手勢支援（時間範圍切換）

---

## 9. 無障礙設計 (Accessibility)

- 所有互動元素確保鍵盤可操作
- 圖表提供文字替代描述（screen reader）
- 顏色對比度符合 WCAG AA（4.5:1 文字，3:1 UI 元素）
- 動畫遵守 `prefers-reduced-motion` 媒體查詢
- 語義化 HTML 結構：`main`, `nav`, `section`, `article`
- 適當使用 `aria-label` 和 `role` 屬性

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 10. 設計 Token 速查表

### Tailwind 常用 Class 組合

```
/* 頁面容器 */
.page: "min-h-screen bg-base text-slate-50"

/* 內容容器 */
.container: "max-w-7xl mx-auto px-4 md:px-8 lg:px-16"

/* 區塊間距 */
.section: "py-16 md:py-24"

/* 標準卡片 */
.card: "bg-surface rounded-2xl border border-glow p-6 md:p-8 hover:border-glow-hover hover:shadow-neon-violet transition-all duration-300"

/* 玻璃卡片 */
.glass-card: "bg-surface/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6 shadow-2xl"

/* 主按鈕 */
.btn-primary: "bg-gradient-primary text-white font-semibold px-8 py-3 rounded-full shadow-neon-violet hover:shadow-neon-pink transition-all duration-300 hover:scale-105 active:scale-95"

/* 次按鈕 */
.btn-secondary: "bg-transparent border border-glow text-violet-400 px-6 py-2.5 rounded-full hover:border-glow-hover hover:bg-violet-500/10 transition-all duration-300"

/* 漸層文字 */
.gradient-text: "bg-gradient-primary bg-clip-text text-transparent"

/* 標題字 */
.heading: "font-display font-extrabold"

/* 數據字 */
.data-text: "font-mono font-bold"

/* 標籤 */
.tag: "inline-flex items-center px-3 py-1 rounded-lg bg-violet-500/15 text-violet-300 text-xs font-medium border border-violet-500/20"

/* 光暈背景 */
.bg-glow: "bg-glow-violet"
```

### 圖示建議

使用 **Lucide React** 圖示庫（輕量、風格統一）：

| 場景     | 圖示名稱              |
| -------- | --------------------- |
| 播放     | `Play`                |
| 分享     | `Share2`              |
| 複製連結 | `Link2` / `Copy`      |
| 下載圖片 | `Download`            |
| Spotify  | 使用 Spotify 官方 SVG |
| 音樂     | `Music` / `Disc3`     |
| 使用者   | `User`                |
| 比較     | `GitCompare`          |
| 趨勢     | `TrendingUp`          |
| 時間     | `Clock`               |

---

## 11. 技術實作建議

### 推薦技術

| 工具                         | 用途                                 |
| ---------------------------- | ------------------------------------ |
| **Next.js 14+ (App Router)** | 框架                                 |
| **Tailwind CSS 3.4+**        | 樣式                                 |
| **Framer Motion**            | 動畫（列表進場、頁面切換、數字計數） |
| **Recharts**                 | 雷達圖、泡泡圖                       |
| **html2canvas**              | 生成分享圖片                         |
| **Lucide React**             | 圖示                                 |
| **next/font**                | 字型最佳化載入                       |

### 效能考量

- 使用 `next/image` 最佳化圖片載入（藝人照片、專輯封面）
- 圖表元件使用 `dynamic import` + `ssr: false` 避免 SSR 問題
- 分享圖片生成在 client-side 執行
- 骨架屏避免 CLS (Cumulative Layout Shift)

---

## 12. 頁面流程圖

```
Landing Page
    │
    ├── [用 Spotify 登入] ──→ Spotify OAuth ──→ 載入動畫 ──→ 個人音樂檔案
    │                                                           │
    │                                                           ├── 瀏覽自己的 Top Artists / Tracks / Genres
    │                                                           │
    │                                                           ├── [產生比較連結] ──→ 複製連結給朋友
    │                                                           │
    │                                                           └── [接受比較邀請] ──→ 品味比較結果
    │                                                                                    │
    │                                                                                    ├── 查看相似度分數
    │                                                                                    ├── 查看共同愛好
    │                                                                                    ├── 查看雷達圖
    │                                                                                    │
    │                                                                                    └── [分享]
    │                                                                                         ├── 儲存圖片
    │                                                                                         ├── 複製連結
    │                                                                                         └── 跟其他人比較
    │
    └── [了解更多] ──→ 頁面內捲動到 How It Works
```
