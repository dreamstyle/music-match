# language: zh-TW
# encoding: UTF-8
#
# MusicMatch — BDD 功能規格
# 撰寫日期：2026-03-12
# 用途：QA 自動化測試依據
#
# 時間範圍對照：
#   短期（近 4 週）= short_term
#   中期（近 6 個月）= medium_term
#   長期（全部時間）= long_term
#

# ==============================================================================
# Feature 1: Spotify 登入與授權
# ==============================================================================

Feature: Spotify 登入與授權
  作為一個想了解自己音樂品味的使用者
  我想要透過 Spotify 帳號登入 MusicMatch
  以便安全地取得我的聽歌紀錄進行分析

  Background:
    Given MusicMatch 網站已正常運作
    And Spotify OAuth 服務可正常連線

  # --- 首次登入流程 ---

  Scenario: 使用者從首頁點擊 Spotify 登入按鈕
    Given 使用者尚未登入
    And 使用者在首頁（Landing Page）
    When 使用者點擊「用 Spotify 登入」按鈕
    Then 系統產生 PKCE code_verifier 並透過 HttpOnly Cookie 儲存於伺服器端
    And 系統產生 code_challenge（SHA-256）
    And 系統產生隨機 state 參數並透過 HttpOnly Cookie 儲存，用於 CSRF 防護
    And 瀏覽器導向 Spotify 授權頁面
    And 授權頁面包含 scope「user-top-read user-read-private」

  Scenario: 使用者在 Spotify 授權頁面同意授權
    Given 使用者已被導向 Spotify 授權頁面
    When 使用者點擊「同意」授權 MusicMatch 存取聽歌資料
    Then Spotify 將使用者導回 /api/auth/callback 並附帶 authorization code
    And callback 頁面顯示載入動畫與「正在分析你的音樂品味...」訊息
    And 系統使用 code 與 code_verifier 向 Spotify 換取 access_token
    And access_token 與使用者資料被儲存至 localStorage
    And 使用者被導向個人音樂檔案頁面（Dashboard）

  Scenario: 使用者在 Spotify 授權頁面拒絕授權
    Given 使用者已被導向 Spotify 授權頁面
    When 使用者點擊「取消」拒絕授權
    Then 使用者被導回首頁
    And 系統顯示提示訊息「需要 Spotify 授權才能使用 MusicMatch」
    And localStorage 中不會儲存任何 token

  Scenario: 授權回傳的 state 參數不匹配
    Given 使用者從 Spotify 授權頁面導回
    When callback 收到的 state 參數與 HttpOnly Cookie 中的 state 不一致
    Then 系統拒絕此次授權流程
    And 顯示錯誤訊息「授權驗證失敗，請重新登入」
    And 使用者被導回首頁

  # --- Token 過期處理 ---

  Scenario: 使用者開啟頁面時 access_token 已過期
    Given 使用者先前已成功登入
    And localStorage 中的 tokenExpiresAt 時間已過
    When 使用者重新開啟 MusicMatch 網站
    Then 系統偵測到 token 已過期
    And 系統清除 localStorage 中所有認證資料
    And 使用者被視為未登入狀態
    And 頁面顯示首頁（Landing Page）

  Scenario: 使用者操作中 access_token 過期
    Given 使用者已登入且正在使用 Dashboard
    When 使用者觸發 Spotify API 呼叫但收到 401 回應
    Then 系統顯示提示訊息「登入已過期，請重新登入」
    And 系統清除 localStorage 中所有認證資料
    And 提供「重新登入」按鈕讓使用者再次授權

  # --- 登出 ---

  Scenario: 使用者主動登出
    Given 使用者已成功登入
    And 使用者在任意已登入頁面
    When 使用者點擊導航列中的「登出」按鈕
    Then 系統清除 localStorage 中的客戶端資料（UserProfile、MusicTaste）
    And 伺服器清除 HttpOnly Cookie 中的 PKCE 資料（code_verifier、auth_state）
    And 使用者被導向首頁（Landing Page）
    And 頁面恢復未登入狀態

  # --- 已登入使用者 ---

  Scenario: 已登入使用者重新開啟網站
    Given 使用者先前已成功登入
    And localStorage 中的 token 尚未過期
    When 使用者開啟 MusicMatch 網站
    Then 系統自動讀取 localStorage 中的 UserProfile
    And 使用者維持登入狀態
    And 導航列顯示使用者的 Spotify 大頭照與顯示名稱


# ==============================================================================
# Feature 2: 個人音樂檔案
# ==============================================================================

Feature: 個人音樂檔案
  作為一個已登入的使用者
  我想要看到自己的音樂品味分析結果
  以便了解自己的聽歌偏好與獨特風格

  Background:
    Given 使用者已透過 Spotify 成功登入
    And access_token 有效且未過期

  # --- 載入個人音樂資料 ---

  Scenario: 首次登入後自動分析音樂品味
    Given 使用者剛完成 Spotify 授權
    And localStorage 中尚無 MusicTaste 資料
    When 系統開始分析音樂品味
    Then 系統顯示載入動畫與進度條
    And 進度條依序更新：
      | 進度 | 訊息                          |
      | 20%  | 正在讀取你的 Top Artists...     |
      | 40%  | 分析你的音樂類型偏好...         |
      | 70%  | 計算你的獨特品味指數...         |
      | 90%  | 即將完成！                     |
    And 系統依序呼叫 Spotify API 取得 top artists 與 top tracks
    And 系統根據 artists 與 tracks 資料計算 AudioProfile（popularity、diversity、mainstream、freshness 四維度）
    And 分析結果被儲存至 localStorage
    And 進度到 100% 後顯示完整的個人音樂檔案頁面

  Scenario: 有快取資料時直接顯示檔案
    Given localStorage 中已有先前分析的 MusicTaste 資料
    When 使用者進入個人音樂檔案頁面
    Then 系統直接從 localStorage 讀取資料
    And 立即顯示個人音樂檔案，無需重新呼叫 Spotify API

  # --- 切換時間範圍 ---

  Scenario Outline: 使用者切換時間範圍查看不同時期的聽歌偏好
    Given 使用者在個人音樂檔案頁面
    And 目前顯示的是預設「近 6 個月」的資料
    When 使用者點擊時間範圍分頁「<時間標籤>」
    Then 系統使用 time_range=<time_range> 重新呼叫 Spotify API
    And 頁面顯示載入狀態
    And 載入完成後以淡入動畫更新所有區塊（Top Artists、Top Tracks、Genre 分布）
    And 分析結果更新至 localStorage

    Examples:
      | 時間標籤   | time_range   |
      | 4 週      | short_term   |
      | 6 個月    | medium_term  |
      | 全部時間   | long_term    |

  Scenario: 切換時間範圍時顯示選中狀態
    Given 使用者在個人音樂檔案頁面
    When 使用者點擊時間範圍分頁中的任一選項
    Then 被選中的分頁顯示底部漸層線標示為選中狀態
    And 其他分頁恢復未選中樣式

  # --- 顯示 Top Artists ---

  Scenario: 顯示使用者的 Top 10 Artists 排行
    Given 音樂品味分析已完成
    And 使用者有足夠的聽歌紀錄
    When 個人音樂檔案頁面載入完成
    Then 「Top Artists」區塊顯示最多 10 位藝人
    And 每位藝人顯示排名數字、Spotify 大頭照、藝人名稱、主要音樂類型
    And 排名數字使用等寬字型並以紫色顯示
    And 藝人照片為圓角正方形
    And 列表項目依次以淡入動畫進場

  Scenario: 滑鼠懸停在藝人卡片上
    Given 個人音樂檔案頁面已顯示 Top Artists 列表
    When 使用者將滑鼠移到某位藝人的卡片上
    Then 該卡片邊框發光效果增強
    And 藝人照片輕微放大

  # --- 顯示 Top Tracks ---

  Scenario: 顯示使用者的 Top 10 Tracks 排行
    Given 音樂品味分析已完成
    When 個人音樂檔案頁面載入完成
    Then 「Top Tracks」區塊顯示最多 10 首歌曲
    And 每首歌顯示專輯封面圖片（圓角正方形）、排名數字、歌曲名稱、演出藝人名稱
    And 如果有 preview_url，則顯示 30 秒預覽播放按鈕

  Scenario: Track 的專輯封面圖片顯示
    Given 音樂品味分析已完成
    And Track 資料包含 albumImageUrl 欄位
    When 個人音樂檔案頁面載入完成
    Then 每首歌曲左側顯示專輯封面圖片（56×56px 圓角正方形）
    And 圖片使用 Spotify 回傳的 300px 尺寸封面（或最小可用尺寸）

  Scenario: Track 沒有專輯封面時的 fallback 顯示
    Given 某首歌曲的 albumImageUrl 為 null
    When 該歌曲在 Top Tracks 列表中顯示
    Then 顯示預設的佔位元素（含音符圖示或歌曲名稱首字）
    And 佔位元素大小與專輯封面一致

  Scenario: 使用者播放歌曲預覽
    Given Top Tracks 列表中某首歌曲有 preview_url
    When 使用者點擊該歌曲的播放按鈕
    Then 系統播放該歌曲的 30 秒預覽音檔
    And 播放按鈕變為暫停按鈕
    And 按鈕顯示音波動畫效果

  Scenario: 使用者暫停歌曲預覽
    Given 某首歌曲正在播放預覽
    When 使用者點擊暫停按鈕
    Then 音檔停止播放
    And 按鈕恢復為播放圖示
    And 音波動畫停止

  Scenario: 播放新歌曲時自動停止上一首
    Given 某首歌曲正在播放預覽
    When 使用者點擊另一首歌曲的播放按鈕
    Then 上一首歌曲自動停止
    And 新歌曲開始播放

  # --- 顯示 Genre 分布 ---

  Scenario: 顯示使用者的音樂類型分布
    Given 音樂品味分析已完成
    When 個人音樂檔案頁面載入完成
    Then 「Genre 分布」區塊顯示前 10 個 genre 的標籤雲
    And 每個 genre 標籤以首字大寫顯示（CSS capitalize）
    And 區塊下方另以橫向長條圖顯示各類型百分比
    And 長條圖中的 genre 名稱同樣以首字大寫顯示

  Scenario: 桌面版 Genre Tooltip 顯示中文翻譯（hover）
    Given 個人音樂檔案頁面已顯示 Genre 分布
    And 使用者使用滑鼠操作（非觸控裝置）
    When 使用者將滑鼠移到某個 genre 標籤（如 "mandopop"）上方
    Then 延遲 300ms 後顯示 Tooltip
    And Tooltip 顯示該 genre 的中文翻譯（如「華語流行」）
    And Tooltip 附帶箭頭指向觸發元素
    When 使用者將滑鼠移開
    Then Tooltip 消失

  Scenario: 行動版 Genre Tooltip 顯示中文翻譯（tap toggle）
    Given 個人音樂檔案頁面已顯示 Genre 分布
    And 使用者使用觸控操作
    When 使用者點擊某個 genre 標籤
    Then Tooltip 立即顯示該 genre 的中文翻譯
    When 使用者再次點擊同一個標籤
    Then Tooltip 消失
    When Tooltip 顯示中，使用者點擊其他區域
    Then Tooltip 消失

  Scenario: Genre 沒有中文翻譯時不顯示 Tooltip
    Given 某個 genre 不在中文翻譯對照表中
    When 該 genre 的 getGenreLabel() 回傳 null
    Then Tooltip 元件不渲染 tooltip 彈出層
    And 只顯示原始 genre 標籤文字（仍然首字大寫）

  Scenario: Genre Tooltip 支援鍵盤操作
    Given 個人音樂檔案頁面已顯示 Genre 分布
    When 使用者透過 Tab 鍵聚焦到某個 genre 標籤
    Then Tooltip 立即顯示中文翻譯
    When 使用者按 Escape 鍵
    Then Tooltip 消失
    When 使用者按 Tab 離開
    Then Tooltip 消失

  # --- Profile Header ---

  Scenario: 顯示使用者檔案標頭
    Given 使用者已登入且有 Spotify 資料
    When 個人音樂檔案頁面載入完成
    Then 標頭顯示使用者的 Spotify 大頭照（圓形裁切）
    And 顯示「{displayName} 的音樂品味」
    And 顯示自動生成的品味人格標籤


# ==============================================================================
# Feature 3: 品味比較
# ==============================================================================

Feature: 品味比較
  作為一個想和朋友比較音樂品味的使用者
  我想要產生分享連結並查看配對結果
  以便與朋友分享我們的音樂品味異同

  Background:
    Given 使用者已透過 Spotify 成功登入
    And 使用者已完成音樂品味分析

  # --- 發起比較（產生分享連結）---

  Scenario: 使用者產生比較分享連結
    Given 使用者在個人音樂檔案頁面
    When 使用者點擊「產生比較連結」按鈕
    Then 系統將使用者的 MusicTaste 資料序列化為 Base64 編碼
    And 產生格式為 /match?data=<base64> 的分享連結
    And 連結自動複製到剪貼簿
    And 顯示 toast 提示「連結已複製！傳給朋友來比較吧」

  Scenario: 分享連結包含完整的品味資料
    Given 使用者已產生分享連結
    When 檢視連結中的 data 參數
    Then 解碼後包含使用者的 topArtists、topTracks、topGenres、audioProfile
    And 資料格式符合 MusicTaste interface 結構

  # --- 接受比較（朋友點進連結）---

  Scenario: 已登入的朋友開啟分享連結
    Given 使用者 B 已登入 MusicMatch 且已有音樂品味資料
    When 使用者 B 開啟使用者 A 的分享連結 /match?data=<base64>
    Then 系統從 URL 解碼使用者 A 的 MusicTaste 資料
    And 系統從 localStorage 讀取使用者 B 的 MusicTaste 資料
    And 系統自動計算兩人的品味相似度
    And 顯示完整的品味比較結果頁面

  Scenario: 未登入的訪客開啟分享連結
    Given 訪客尚未登入 MusicMatch
    When 訪客開啟某人的分享連結 /match?data=<base64>
    Then 系統顯示提示訊息「先用 Spotify 登入，看看你們的音樂品味有多合拍！」
    And 提供「用 Spotify 登入」按鈕
    And 登入完成後自動導回比較結果頁面

  # --- 計算相似度分數 ---

  Scenario: 系統計算整體相似度分數
    Given 使用者 A 和使用者 B 的音樂品味資料都已備齊
    When 系統執行品味配對演算法
    Then 系統計算 genres 相似度（Jaccard 加權）佔比 45%
    And 系統計算 artists 相似度（共同藝人比例）佔比 40%
    And 系統計算 audio profile 相似度（四維度差值平均）佔比 15%
    And 整體分數 = genres * 0.45 + artists * 0.4 + audioProfile * 0.15
    And 分數為 0 到 100 的整數

  Scenario Outline: 根據分數顯示不同的趣味評語
    Given 兩位使用者的品味比較已完成
    When 相似度分數為 <score>
    Then 系統顯示評語「<label>」

    Examples:
      | score | label                                     |
      | 95    | 你們根本是音樂靈魂伴侶！                    |
      | 78    | 品味超合拍，可以一起去音樂祭！               |
      | 55    | 有交集但各有風格，互相推歌很適合！            |
      | 35    | 品味南轅北轍，但這就是有趣的地方！            |
      | 15    | 完全不同世界的人！來交換歌單吧！              |

  # --- 顯示比較結果 ---

  Scenario: 顯示比較結果頁面的完整內容
    Given 品味配對結果已計算完成
    When 比較結果頁面載入完成
    Then 頁面頂部顯示兩位使用者的大頭照與名稱，中間有「VS」標示
    And 顯示相似度分數（大字體圓環動畫，從 0 跳動計數到最終值）
    And 分數下方顯示對應的趣味評語
    And 顯示「共同愛好」區塊（共同藝人頭像網格、共同類型標籤）
    And 顯示「風格雷達圖」（四維度：popularity / diversity / mainstream / freshness）
    And 雷達圖中使用者 A 為紫色、使用者 B 為粉色
    And 顯示「各自獨特品味」區塊（雙方各自獨有的 genres 和 artists）

  Scenario: 比較結果頁面的動畫效果
    Given 品味配對結果頁面正在載入
    When 頁面各區塊進入視野
    Then 相似度分數從 0 跳動計數到最終值（1.5 秒 ease-out）
    And SVG 圓環從 0 度順時針繪製到對應角度
    And 雷達圖多邊形從中心點向外展開（0.8 秒 ease-out）
    And 使用者 B 的雷達圖延遲 0.2 秒展開
    And 共同藝人頭像依次淡入進場（每項間隔 80ms）

  Scenario: 共同藝人頭像互動
    Given 比較結果頁面已載入完成
    And 兩位使用者有共同喜愛的藝人
    When 使用者將滑鼠移到共同藝人的頭像上
    Then 顯示該藝人的名稱 tooltip

  Scenario: 沒有共同藝人時的顯示
    Given 兩位使用者完全沒有共同的 top artists
    When 比較結果頁面載入完成
    Then 「共同藝人」區塊顯示提示「你們的品味各有千秋，沒有交集反而更有趣！」
    But 其他區塊（genres 比較、雷達圖）仍正常顯示

  Scenario: 分數背景光暈隨分數變化
    Given 比較結果頁面已載入
    When 相似度分數 >= 70
    Then 分數背景使用暖色光暈（amber 到 pink 漸層）
    When 相似度分數 < 70
    Then 分數背景使用冷色光暈（cyan 到 blue 漸層）


# ==============================================================================
# Feature 4: 分享結果
# ==============================================================================

Feature: 分享結果
  作為一個完成品味比較的使用者
  我想要將比較結果分享到社群平台
  以便讓更多朋友看到我們的音樂品味對比

  Background:
    Given 使用者已完成品味比較
    And 比較結果頁面已顯示

  # --- 產生分享卡片圖片 ---

  Scenario: 使用者產生社群貼文版分享圖片（1:1）
    Given 使用者在比較結果頁面
    When 使用者點擊「儲存結果圖片」按鈕
    Then 系統使用 html2canvas 擷取比較結果區塊
    And 產生 1080 x 1080px 的社群貼文版圖片
    And 圖片包含：
      | 元素               |
      | MusicMatch Logo    |
      | 雙方大頭照與名稱    |
      | 相似度分數          |
      | 趣味評語           |
      | 共同最愛藝人（前 3 位）|
      | musicmatch.app 浮水印 |
    And 圖片使用深色漸層背景
    And 瀏覽器觸發圖片下載

  Scenario: 使用者產生 Story 版分享圖片（9:16）
    Given 使用者在比較結果頁面
    When 使用者選擇「Story 格式」並點擊儲存
    Then 系統產生 1080 x 1920px 的 Story 版圖片
    And 圖片額外包含小型雷達圖
    And 圖片底部顯示 musicmatch.app 品牌標示

  # --- 分享到社群平台 ---

  Scenario: 使用者複製比較結果的分享連結
    Given 使用者在比較結果頁面
    When 使用者點擊「分享連結」按鈕
    Then 比較結果頁面的 URL 被複製到剪貼簿
    And 顯示 toast 提示「連結已複製！」

  Scenario: 使用者想跟其他朋友比較
    Given 使用者在比較結果頁面
    When 使用者點擊「跟其他人比較」按鈕
    Then 使用者被導回個人音樂檔案頁面
    And 頁面滾動到「產生比較連結」區塊

  # --- 透過連結查看結果 ---

  Scenario: 第三方透過分享連結查看比較結果
    Given 某人收到比較結果頁面的分享連結
    When 該人在瀏覽器中開啟連結
    Then 頁面顯示完整的比較結果（雙方資料、分數、雷達圖）
    And 頁面底部顯示 CTA「想知道你的音樂品味嗎？」並附「用 Spotify 登入」按鈕

  Scenario: 分享圖片文字對比度符合無障礙標準
    Given 系統正在產生分享圖片
    When 圖片渲染完成
    Then 所有文字與背景的對比度符合 WCAG AA 標準（4.5:1 以上）


# ==============================================================================
# Feature 5: Demo 模式
# ==============================================================================

Feature: Demo 模式
  作為一個沒有 Spotify 帳號的訪客
  我想要透過 Demo 模式預覽 MusicMatch 的功能
  以便在不登入的情況下了解產品的品味分析與配對效果

  Background:
    Given MusicMatch 網站已正常運作

  # --- 選擇 Demo 角色 ---

  Scenario: 訪客在首頁展開 Demo 模式選單
    Given 訪客尚未登入 MusicMatch
    And 訪客在首頁（Landing Page）
    When 訪客點擊「沒有 Spotify？體驗 Demo」連結
    Then 頁面展開 Demo 角色選擇區塊
    And 顯示 3 組預設角色的卡片網格（3 欄排列）

  Scenario Outline: 訪客選擇一個 Demo 角色
    Given 訪客已展開 Demo 角色選擇區塊
    When 訪客點擊「<角色名稱>」角色卡片
    Then 系統將該角色的 UserProfile 儲存至 sessionStorage（musicmatch_demo_profile）
    And 系統將該角色的預建 MusicTaste 資料儲存至 sessionStorage（musicmatch_demo_taste）
    And 訪客被導向 Demo Dashboard（/demo/dashboard）

    Examples:
      | 角色名稱       | 角色 ID         | 代表藝人                             |
      | 華語流行樂迷   | demo_mandopop   | 周杰倫 / 五月天 / 林俊傑             |
      | K-Pop 狂粉     | demo_kpop       | BTS / BLACKPINK / NewJeans           |
      | 聽團仔         | demo_twindie    | 落日飛車 / 草東沒有派對 / 大象體操    |

  # --- Demo Dashboard（/demo/dashboard）---

  Scenario: Demo 使用者查看預覽音樂檔案
    Given 使用者已選擇 Demo 角色
    When 使用者進入 /demo/dashboard 頁面
    Then 頁面從 sessionStorage 讀取預建的 MusicTaste 資料
    And 正常顯示 Top Artists（12 位）、Top Tracks（12 首，含專輯封面）、Genre 分布、風格雷達圖（四維度）
    And 導航列顯示琥珀色「Demo Mode」標記
    And 導航列提供「用 Spotify 登入」按鈕和「結束 Demo」按鈕

  Scenario: Demo Dashboard 不呼叫 Spotify API
    Given 使用者以 Demo 模式瀏覽
    When 使用者瀏覽 /demo/dashboard 的各個區塊
    Then 系統不會呼叫任何 Spotify API
    And 不會檢查 access_token 是否過期

  Scenario: Demo Dashboard 不顯示時間範圍切換
    Given 使用者以 Demo 模式瀏覽 /demo/dashboard
    When 頁面載入完成
    Then 不顯示時間範圍分頁（4 週 / 6 個月 / 全部時間）
    And 僅顯示預建的固定資料

  # --- Demo 品味比較（/demo/match）---

  Scenario: Demo 使用者產生比較連結
    Given 使用者以 Demo 角色 A 在 /demo/dashboard 頁面
    When 使用者點擊「產生比較連結」按鈕
    Then 系統將 Demo 角色 A 的 MusicTaste 序列化為 Base64 編碼
    And 產生格式為 /demo/match?data=<base64> 的比較連結
    And 連結自動複製到剪貼簿

  Scenario: 另一 Demo 使用者開啟比較連結
    Given 使用者以 Demo 角色 B 在 /demo/dashboard
    When 使用者開啟 Demo 角色 A 的比較連結 /demo/match?data=<base64>
    Then 系統從 URL 解碼 Demo 角色 A 的 MusicTaste 資料
    And 系統從 sessionStorage 讀取 Demo 角色 B 的 MusicTaste 資料
    And 系統計算兩個 Demo 角色的品味相似度
    And 顯示完整的比較結果頁面（分數、共同藝人、雷達圖）

  # --- 路由分離與資料隔離 ---

  Scenario: Demo 路由與真實路由完全分離
    Given 系統已定義以下路由對照
      | 真實路由     | Demo 路由           |
      | /dashboard   | /demo/dashboard     |
      | /match       | /demo/match         |
    When 使用者以 Demo 模式瀏覽
    Then 使用者只能存取 /demo/* 路由
    And /dashboard 和 /match 路由不會讀取 sessionStorage 中的 Demo 資料

  Scenario: Demo 資料使用 sessionStorage，不影響 localStorage
    Given 使用者先前已透過 Spotify 登入
    And localStorage 中存有 musicmatch_user_profile 與 musicmatch_music_taste
    When 使用者在另一分頁選擇 Demo 角色
    Then Demo 資料儲存於 sessionStorage（musicmatch_demo_profile、musicmatch_demo_taste）
    And localStorage 中的 Spotify 真實資料完全不受影響
    And 兩組資料在不同的 storage 機制中各自獨立

  Scenario: 關閉分頁後 Demo 資料自動清除
    Given 使用者以 Demo 模式瀏覽 /demo/dashboard
    When 使用者關閉該瀏覽器分頁
    Then sessionStorage 中的 Demo 資料（musicmatch_demo_profile、musicmatch_demo_taste）自動被瀏覽器清除
    And localStorage 中的 Spotify 真實資料不受影響

  # --- NavBar 三種狀態 ---

  Scenario: 未登入狀態的導航列
    Given 使用者未登入且不在 Demo 模式
    When 使用者瀏覽任何頁面
    Then 導航列顯示 Logo 和「用 Spotify 登入」按鈕

  Scenario: Demo 模式的導航列
    Given 使用者以 Demo 模式瀏覽
    When 使用者在 /demo/* 頁面查看導航列
    Then 導航列顯示 Logo
    And 顯示琥珀色「Demo Mode」標記
    And 顯示「用 Spotify 登入」按鈕（點擊進入 OAuth 授權流程）
    And 顯示「結束 Demo」按鈕

  Scenario: 已登入狀態的導航列
    Given 使用者已透過 Spotify 登入
    When 使用者在 /dashboard 或 /match 頁面查看導航列
    Then 導航列顯示 Logo、「我的檔案」連結和「登出」按鈕

  # --- 結束 Demo ---

  Scenario: 使用者結束 Demo 模式
    Given 使用者以 Demo 模式瀏覽 /demo/dashboard
    When 使用者點擊導航列中的「結束 Demo」按鈕
    Then 系統清除 sessionStorage 中的 musicmatch_demo_profile 和 musicmatch_demo_taste
    And 使用者被導向首頁（Landing Page）
    And 頁面恢復未登入狀態

  Scenario: Demo 使用者點擊「用 Spotify 登入」升級為真實帳號
    Given 使用者以 Demo 模式瀏覽 /demo/dashboard
    When 使用者點擊導航列中的「用 Spotify 登入」按鈕
    Then 系統開始 Spotify OAuth PKCE 授權流程
    And 授權完成後使用者被導向 /dashboard（真實路由）
    And Spotify 資料儲存至 localStorage
    And sessionStorage 中的 Demo 資料在後續關閉分頁時自動清除


# ==============================================================================
# Feature 6: 邊界情況與錯誤處理
# ==============================================================================

Feature: 邊界情況與錯誤處理
  作為一個使用 MusicMatch 的使用者
  我希望在遇到問題時能看到清楚的錯誤訊息
  以便了解發生了什麼並知道下一步該怎麼做

  # --- Spotify API 失敗 ---

  Scenario: Spotify API 回傳 429 (Rate Limit)
    Given 使用者已登入
    When 系統呼叫 Spotify API 時收到 429 Too Many Requests 回應
    Then 系統顯示友善的錯誤訊息「Spotify 太忙了，請稍後再試」
    And 提供「重試」按鈕

  Scenario: Spotify API 回傳 500 (Server Error)
    Given 使用者已登入
    When 系統呼叫 Spotify API 時收到 500 Internal Server Error 回應
    Then 系統顯示錯誤訊息「Spotify 暫時無法連線，請稍後再試」
    And 提供「重試」按鈕

  Scenario: 網路斷線時嘗試載入資料
    Given 使用者已登入
    And 使用者的網路連線中斷
    When 系統嘗試呼叫 Spotify API
    Then 系統顯示錯誤訊息「網路連線失敗，請檢查網路後重試」
    And 提供「重試」按鈕
    But 如果 localStorage 中有先前的快取資料，仍可顯示舊資料

  Scenario: Spotify API 回傳 401 (Unauthorized)
    Given 使用者已登入
    When 系統呼叫 Spotify API 時收到 401 Unauthorized 回應
    Then 系統清除 localStorage 中所有認證資料
    And 顯示提示訊息「登入已過期，請重新登入」
    And 提供「重新登入」按鈕

  Scenario: 分析過程中某一步驟失敗
    Given 使用者正在進行音樂品味分析
    And Top Artists 已成功取得
    When 系統呼叫 Top Tracks API 失敗
    Then 系統停止分析流程
    And 進度條停在失敗的步驟
    And 顯示錯誤訊息「分析失敗，請重試」
    And 提供「重試」按鈕

  # --- 無效的分享連結 ---

  Scenario: 開啟包含無效 Base64 的分享連結
    Given 使用者開啟一個 /match?data=<invalid_base64> 的連結
    When 系統嘗試解碼 URL 中的 data 參數
    Then Base64 解碼失敗
    And 系統顯示錯誤訊息「這個連結似乎無效或已損壞」
    And 提供「回到首頁」按鈕

  Scenario: 開啟 data 參數結構不完整的分享連結
    Given 使用者開啟一個 /match?data=<valid_base64_but_wrong_structure> 的連結
    When 系統成功解碼 Base64 但 JSON 結構不符合 MusicTaste 格式
    Then 系統顯示錯誤訊息「這個連結似乎無效或已損壞」
    And 提供「回到首頁」按鈕

  Scenario: 開啟缺少 data 參數的比較頁面
    Given 使用者直接開啟 /match 頁面（沒有 ?data= 參數）
    When 頁面載入
    Then 系統顯示提示訊息「請從個人音樂檔案頁面產生比較連結」
    And 提供「前往我的音樂檔案」按鈕（已登入使用者）
    Or 提供「用 Spotify 登入」按鈕（未登入使用者）

  Scenario: 分享連結中的 data 參數被截斷
    Given 使用者開啟一個 /match?data=<truncated_base64> 的連結
    When 系統嘗試解碼被截斷的 Base64 字串
    Then 解碼或 JSON 解析失敗
    And 系統顯示錯誤訊息「這個連結似乎無效或已損壞」
    And 提供「回到首頁」按鈕

  # --- 沒有足夠聽歌資料的使用者 ---

  Scenario: 新 Spotify 帳號沒有聽歌紀錄
    Given 使用者成功登入
    And 使用者的 Spotify 帳號為新建立，幾乎沒有聽歌紀錄
    When 系統呼叫 Spotify API 取得 Top Artists
    And API 回傳空陣列（items: []）
    Then 系統顯示友善訊息「你的 Spotify 聽歌紀錄還不夠多，先去多聽些歌吧！」
    And 提供建議：「至少聽 20 位不同藝人的歌曲後再來分析」
    And 不會產生 MusicTaste 資料

  Scenario: Artists 缺少 genres 或 popularity 資料（Spotify Development Mode）
    Given 使用者成功取得 Top Artists 和 Top Tracks
    And Spotify App 處於 Development Mode（僅限 5 位授權使用者）
    When artists 的 genres 或 popularity 欄位為空
    Then 系統啟用 smart degradation 機制
    And AudioProfile 缺失的維度使用預設中間值 0.5
    And 系統仍然產生完整的 MusicTaste 資料
    And 雷達圖正常顯示（部分維度可能為預設值）

  Scenario Outline: 不同時間範圍可能有不同資料量
    Given 使用者的 Spotify 帳號使用不到一個月
    When 使用者切換到「<時間範圍>」
    Then 系統呼叫對應 time_range 的 API
    And 如果該時間範圍回傳資料少於 5 筆
    Then 系統顯示提示「在這個時間範圍內你的聽歌紀錄比較少，結果可能不太準確」

    Examples:
      | 時間範圍  |
      | 4 週     |
      | 6 個月   |
      | 全部時間  |

  # --- Demo 路由保護 ---

  Scenario: 未選擇 Demo 角色直接存取 /demo/dashboard
    Given sessionStorage 中沒有 Demo 資料
    When 使用者直接在瀏覽器輸入 /demo/dashboard
    Then 系統偵測到 sessionStorage 中無 musicmatch_demo_profile
    And 使用者被導回首頁（Landing Page）

  Scenario: 未選擇 Demo 角色直接存取 /demo/match
    Given sessionStorage 中沒有 Demo 資料
    When 使用者直接在瀏覽器輸入 /demo/match?data=<base64>
    Then 系統偵測到 sessionStorage 中無 musicmatch_demo_profile
    And 使用者被導回首頁（Landing Page）

  Scenario: clearDemo 和 clearAuth 互不影響
    Given sessionStorage 中存有 Demo 資料
    And localStorage 中存有 Spotify 真實資料
    When 系統執行 clearDemo()
    Then sessionStorage 中的 musicmatch_demo_profile 和 musicmatch_demo_taste 被移除
    But localStorage 中的 musicmatch_user_profile 和 musicmatch_music_taste 保持不變
    When 系統執行 clearAuth()
    Then localStorage 中的 musicmatch_user_profile 和 musicmatch_music_taste 被移除
    But sessionStorage 不受影響

  # --- localStorage 相關 ---

  Scenario: localStorage 被使用者手動清除
    Given 使用者先前已登入並有分析資料
    When 使用者透過瀏覽器開發者工具清除 localStorage
    And 使用者重新載入 MusicMatch 頁面
    Then 系統偵測不到登入資訊
    And 頁面顯示為未登入狀態（首頁）

  Scenario: localStorage 中的資料格式損壞
    Given localStorage 中的 MusicTaste 資料被意外修改為無效 JSON
    When 系統嘗試讀取 MusicTaste 資料
    Then JSON.parse 失敗被 catch 處理
    And 系統回傳 null 而非拋出例外
    And 系統視為無快取資料，重新進行分析

  # --- 無障礙相關 ---

  Scenario: 使用者偏好減少動畫
    Given 使用者的作業系統或瀏覽器設定了 prefers-reduced-motion: reduce
    When 使用者瀏覽 MusicMatch 任何頁面
    Then 所有動畫持續時間縮短至接近 0
    And 浮動專輯封面停止浮動
    And 分數計數動畫直接顯示最終值
    And 頁面功能不受影響

  Scenario: 鍵盤操作所有互動元素
    Given 使用者僅使用鍵盤操作
    When 使用者按 Tab 鍵在頁面上導航
    Then 所有按鈕、連結、分頁切換元素都可以透過 Tab 獲得焦點
    And 焦點元素有可見的 focus 樣式
    And 按 Enter 或 Space 可以觸發按鈕操作
