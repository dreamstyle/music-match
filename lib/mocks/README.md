# Mock Data

開發與測試用的假資料，不需要串接 Spotify API 即可使用。

## 使用方式

```typescript
// 透過統一入口 import
import {
  MOCK_TASTE_ROCK,
  MOCK_TASTE_ELECTRO,
  MOCK_TASTE_POP,
  MOCK_MATCH_HIGH,
  MOCK_MATCH_MEDIUM,
  MOCK_MATCH_LOW,
} from '@/lib/mocks'
```

## 檔案說明

| 檔案                        | 內容                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `mock-spotify-responses.ts` | 模擬 Spotify API 原始回應（user profile、top artists、top tracks、audio features） |
| `mock-taste-data.ts`        | 三位不同風格的 `MusicTaste` 資料（搖滾迷 Alex、電子樂迷 Maya、流行樂迷 Jamie）     |
| `mock-match-results.ts`     | 預算好的配對結果（高 / 中 / 低相似度）                                             |
| `index.ts`                  | 統一 re-export 入口                                                                |

## Mock 使用者

| 變數                 | 風格 | 使用者名稱 | 特色                                     |
| -------------------- | ---- | ---------- | ---------------------------------------- |
| `MOCK_TASTE_ROCK`    | 搖滾 | Alex       | Radiohead、Arctic Monkeys、Nirvana 等    |
| `MOCK_TASTE_ELECTRO` | 電子 | Maya       | Daft Punk、Aphex Twin、Four Tet 等       |
| `MOCK_TASTE_POP`     | 流行 | Jamie      | Taylor Swift、Billie Eilish、Dua Lipa 等 |

## 配對結果

| 變數                | 配對組合           | 預期相似度                     |
| ------------------- | ------------------ | ------------------------------ |
| `MOCK_MATCH_HIGH`   | Alex vs Alex Clone | 100（完全相同）                |
| `MOCK_MATCH_MEDIUM` | Alex vs Maya       | 中等（搖滾 vs 電子，部分交集） |
| `MOCK_MATCH_LOW`    | Maya vs Jamie      | 低（電子 vs 流行，幾乎無交集） |

## 注意事項

- 配對結果使用 `computeMatch` 實際演算法計算，數值與真實邏輯一致
- 所有型別與 `lib/spotify/types.ts` 完全一致
- Spotify API 回應資料的結構與真實 API 格式相同，可用於 mock fetch
