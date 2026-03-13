# MusicMatch Demo 模式 — 設計 Review 報告

> UI/UX 設計師針對 Demo 模式功能的設計一致性審查
> 日期：2026-03-13

---

## 總覽

Demo 模式的 UI 實作整體品質良好，融入 Landing Page 的方式自然，角色卡片設計清楚，Demo Mode 標籤也不突兀。以下是逐項審查結果。

**評分：8.5/10** — 幾個細節可以調整讓體驗更完整。

---

## PASS — 符合設計規範的項目

### 1. Landing Page 的 Demo 入口（`app/page.tsx`）

- **視覺層級正確**：SpotifyLoginButton 是主要 CTA（primary button + `animate-glow`），Demo 入口是次要的文字連結（`text-slate-400 text-sm`），層級差異明確，不會搶走 Spotify 登入的注意力
- **文案好**：「沒有 Spotify？體驗 Demo」用提問方式引導，自然不突兀
- **Sparkles 圖示**：使用 Lucide `Sparkles` 搭配 Demo 入口，增加吸引力且暗示這是一個特別的體驗
- **雙處放置**：Hero 和 Footer CTA 都有放 DemoSelector，確保使用者在兩個 CTA 區塊都能找到 Demo 入口
- **紫色高亮**：「體驗 Demo」文字用 `text-violet-400` 搭配底線，視覺上暗示可點擊，且用了品牌色

### 2. DemoSelector 元件（`components/auth/DemoSelector.tsx`）

- **展開/收合機制**：預設收合，點擊後才展開角色卡片，避免 Landing Page 資訊過載
- **卡片佈局**：`grid grid-cols-1 sm:grid-cols-3 gap-4`，三欄網格在桌面呈現良好，mobile 垂直堆疊
- **卡片樣式**：使用 `bg-surface rounded-2xl border border-border-glow` — 和全站卡片風格一致
- **Hover 效果**：`hover:border-violet-500/50 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)]` — 邊框亮化 + 微弱光暈，符合霓虹風格
- **名稱 hover 變色**：`group-hover:text-violet-400` — 好的互動回饋
- **取消按鈕**：使用 `variant="ghost"` 的 Button，低調不干擾，符合設計系統
- **最大寬度限制**：`max-w-xl mx-auto` 避免卡片在大螢幕上過度拉伸

### 3. NavBar Demo Mode 標籤（`components/ui/NavBar.tsx`）

- **位置合理**：放在導航列右側、「我的檔案」連結左邊
- **Amber 配色**：`bg-amber-500/15 text-amber-400 border border-amber-500/25` — 用琥珀色而非品牌色，正確地表達「這是特殊狀態」而非品牌元素
- **標籤尺寸**：`text-xs px-2 py-1 rounded-full` — 小巧不佔空間，不影響導航列佈局
- **只在 Demo 模式顯示**：`{isDemo && (...)}` — 正確的條件渲染

### 4. Dashboard Demo 模式呈現（`app/dashboard/page.tsx`）

- **品味人格標籤已實作**：使用 `getTastePersona()` + 漸層背景徽章 `bg-linear-to-br from-violet-500 to-pink-500 text-white rounded-full shadow-[...]` — 完全符合 design-review.md Issue #2 的建議，很好
- **Time Range Tab 在 Demo 模式正確處理**：`!isDemo` 才觸發真實 API 呼叫，Demo 模式下切換 tab 不會 crash
- **Genre 分布、雷達圖正常顯示**：已確認 demo data 都有完整的 `topGenres` 和 `audioProfile`
- **ErrorBoundary 包裹**：整個 main 區塊被 ErrorBoundary 包住，增加穩定性

### 5. Demo 資料品質（`lib/demo/data.ts`）

- **三組角色差異化明確**：
  - Rock Soul：alternative rock / indie rock 為主，中高流行度
  - Party Mode：electronic / house / ambient 為主，中等流行度但高多樣性
  - Pop Star：pop / r&b / dance pop 為主，極高流行度但低多樣性
- **藝人選擇真實可信**：都是知名藝人，使用者一看就懂每個角色代表的品味
- **Subtitle 展示代表藝人**：每個角色列出 3 位代表藝人，資訊密度恰到好處
- **Genre 分數加總合理**：每組都接近 100%，分布符合該品味類型的特徵
- **AudioProfile 差異化充足**：
  - Rock Soul: popularity=0.74, diversity=0.65, mainstream=0.85, freshness=0.58 → **Genre Hopper**
  - Party Mode: popularity=0.60, diversity=0.75, mainstream=0.54, freshness=0.71 → **Trailblazer**
  - Pop Star: popularity=0.90, diversity=0.45, mainstream=0.94, freshness=0.38 → **Pop Connoisseur**
  - 三個角色的雷達圖形狀會明顯不同，persona 也各不相同

### 6. 雷達圖維度更新（`TasteChart.tsx`）

上次 review 提到的 Issue #1（雷達圖維度不匹配）已修正：

- 新的 `AudioProfile` type 有 4 個維度：`popularity` / `diversity` / `mainstream` / `freshness`
- `DIMENSION_LABELS` 更新為：流行度 / 探索度 / 主流性 / 新鮮度
- 雖然和原始設計（6 維度）不同，但 4 維度的雷達圖更簡潔清楚，是合理的設計適應

### 7. Storage 層（`lib/storage/index.ts`）

- **Demo 模式旗標**：獨立的 `DEMO_MODE` key，和 user profile / taste 分開管理
- **清除邏輯正確**：`clearAuth()` 同時清除 demo mode flag，登出後不會殘留狀態

---

## ISSUE — 需要調整的項目

### Issue 1: 角色卡片缺少 Emoji 背景或漸層區隔

**嚴重程度**：低

**現況**：三張角色卡片只靠頂部的 emoji（🎸 🎛️ 🎤）和文字區分，視覺上三張卡片幾乎一樣（同樣的 `bg-surface` + `border-border-glow`）。

**建議**：為每個角色加入微弱的特色漸層背景，強化差異感：

```tsx
// 每個角色一個獨特的微弱底色
const CARD_ACCENTS = {
  demo_rock: 'from-orange-500/5 to-transparent',   // 暖色搖滾感
  demo_electro: 'from-cyan-500/5 to-transparent',  // 冷色電子感
  demo_pop: 'from-pink-500/5 to-transparent',       // 粉色流行感
}

// 卡片加上 bg-gradient-to-b
<button className="group bg-surface bg-gradient-to-b {accent} rounded-2xl ...">
```

這樣每張卡片會有極微妙的色調差異，讓使用者一眼就感受到三種品味的不同氣質。

---

### Issue 2: Demo 角色頭像 Placeholder 只顯示首字母，可以更有個性

**嚴重程度**：低

**現況**：所有 demo 角色的 `imageUrl: null`，Avatar fallback 顯示首字母（R / P / P），其中 Party Mode 和 Pop Star 都是 "P" 開頭，容易混淆。

**建議方案 A — 用 emoji 當頭像**：

```tsx
// Avatar 元件新增 emoji fallback
if (!src && emoji) {
  return (
    <div
      className={`${sizeClass} rounded-full bg-surface border-2 border-violet-500 flex items-center justify-center text-2xl`}
    >
      {emoji}
    </div>
  )
}
```

在 demo profile 中把 emoji 存入 `imageUrl` 欄位（用特殊 prefix 如 `emoji:🎸`），或在 DemoCharacter 的 profile 中新增 emoji 欄位供 Avatar 使用。

**建議方案 B — 用角色名稱全名縮寫**：

在 demo profile 中把 `displayName` 改為更具辨識度的名字：

- Rock Soul → "搖滾老靈魂"（首字母顯示「搖」）
- Party Mode → "電子派對咖"（首字母顯示「電」）
- Pop Star → "流行天后"（首字母顯示「流」）

但這會犧牲英文名的一致感，所以**方案 A 更推薦**。

---

### Issue 3: 展開 Demo 卡片時缺少過渡動畫

**嚴重程度**：低

**現況**：點擊「沒有 Spotify？體驗 Demo」後，角色卡片區塊是瞬間出現的（`{isOpen && ...}`），沒有展開動畫。

**建議**：加上 Framer Motion 或 CSS 過渡，讓展開更流暢：

```tsx
// 方案 A: CSS transition + grid-rows trick
<div className={`grid transition-all duration-300 ease-out ${
  isOpen ? 'grid-rows-[1fr] opacity-100 mt-8' : 'grid-rows-[0fr] opacity-0 mt-0'
}`}>
  <div className="overflow-hidden">
    {/* 卡片內容 */}
  </div>
</div>

// 方案 B: Framer Motion
<AnimatePresence>
  {isOpen && (
    <motion.div
      initial={{ opacity: 0, y: -10, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      exit={{ opacity: 0, y: -10, height: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {/* 卡片內容 */}
    </motion.div>
  )}
</AnimatePresence>
```

---

### Issue 4: Demo 模式下時間範圍 Tab 應視覺提示為不可用

**嚴重程度**：低

**現況**：Demo 模式下，Time Range Tab 看起來可以點擊，但實際上切換後不會重新分析（因為 `!isDemo` 才呼叫 `analyze`）。使用者可能會困惑為什麼切換 tab 後資料沒變。

**建議**：

```tsx
// 方案 A: 隱藏 tab（最簡單）
{
  !isDemo && (
    <div className="flex gap-1 bg-surface rounded-xl p-1 w-fit">
      {/* tabs */}
    </div>
  )
}

// 方案 B: 顯示但加上 disabled 樣式 + tooltip
;<div
  className={`flex gap-1 bg-surface rounded-xl p-1 w-fit ${isDemo ? 'opacity-50 pointer-events-none' : ''}`}
>
  {/* tabs */}
</div>
{
  isDemo && <p className="text-slate-500 text-xs">Demo 模式使用固定資料</p>
}
```

**建議使用方案 A**，直接隱藏 tab，避免 UI 上的困惑。Demo 的重點是展示功能而非時間範圍切換。

---

### Issue 5: Footer CTA 區塊也有 DemoSelector，可能導致雙重展開

**嚴重程度**：極低

**現況**：`app/page.tsx` 在 Hero Section（line 107）和 Footer CTA（line 200）各放了一個 `<DemoSelector />`。因為每個都有各自的 `isOpen` state，使用者可以在 Hero 展開一組、捲到底部又展開一組，同時出現兩組角色卡片。

**建議**：這不是嚴重問題，因為點擊任一角色都會導航到 `/dashboard`。但如果想更精緻，可以把 `isOpen` state 提升到父層，讓兩處共用同一個狀態。這是 P3 的優化，不急。

---

## Demo 資料視覺差異化驗證

### 雷達圖形狀對比

| 維度   | Rock Soul | Party Mode | Pop Star |
| ------ | --------- | ---------- | -------- |
| 流行度 | 74%       | 60%        | **90%**  |
| 探索度 | 65%       | **75%**    | 45%      |
| 主流性 | **85%**   | 54%        | **94%**  |
| 新鮮度 | 58%       | **71%**    | 38%      |

三個角色的雷達圖形狀明顯不同：

- **Rock Soul**：主流性最高但探索度也不低，偏右上的形狀
- **Party Mode**：探索度和新鮮度最高，偏左上的形狀
- **Pop Star**：流行度和主流性極高但探索度和新鮮度很低，偏右下的極端形狀

差異化充足。

### Genre 分布對比

- **Rock Soul**：alternative rock (22%), indie rock (20%), post-punk (10%)... — 長尾分布，子類型多
- **Party Mode**：electronic (28%), house (12%), ambient (10%)... — 最多元，15 個 genre
- **Pop Star**：pop (30%), r&b (12%), dance pop (11%)... — 頭重尾輕，主流集中

差異化充足，三人的長條圖會呈現截然不同的形態。

### 品味人格標籤

- Rock Soul → **Genre Hopper**（多樣但主流）
- Party Mode → **Trailblazer**（高新鮮度 + 高多樣性）
- Pop Star → **Pop Connoisseur**（主流 > 0.6）

三個完全不同的標籤，符合預期。

---

## 總結

| 類別                | 符合度                      |
| ------------------- | --------------------------- |
| Landing Page 整合   | 95% — 視覺層級正確          |
| DemoSelector 元件   | 90% — 缺展開動畫            |
| NavBar Demo 標籤    | 100%                        |
| Dashboard Demo 呈現 | 90% — Tab 需處理            |
| 資料差異化          | 100%                        |
| 頭像 Placeholder    | 75% — 兩個 P 開頭角色易混淆 |
| 設計系統一致性      | 95%                         |

### 優先處理建議

| 優先級 | Issue                                  | 原因           |
| ------ | -------------------------------------- | -------------- |
| P2     | Issue 4: 隱藏 Demo 下的 Time Range Tab | 避免使用者困惑 |
| P3     | Issue 2: 改善頭像 Placeholder          | 提升辨識度     |
| P3     | Issue 1: 卡片加入特色漸層              | 增強差異感     |
| P3     | Issue 3: 展開過渡動畫                  | 體驗優化       |
| Skip   | Issue 5: 雙重展開                      | 不影響功能     |
