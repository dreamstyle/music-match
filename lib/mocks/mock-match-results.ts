// 預算好的配對結果，涵蓋高/中/低三種相似度
// 使用 computeMatch 的實際演算法計算，確保數值一致性

import type { MatchResult } from '@/lib/spotify/types'
import {
  MOCK_TASTE_ROCK,
  MOCK_TASTE_ELECTRO,
  MOCK_TASTE_POP,
  MOCK_USER_INFO,
} from './mock-taste-data'
import { computeMatch } from '@/lib/analysis/similarity'

// --- 高相似度：搖滾迷 vs 搖滾迷（自己跟自己比）---
// 用於 UI 開發時展示「完美匹配」的視覺效果

export const MOCK_MATCH_HIGH: MatchResult = computeMatch(
  MOCK_TASTE_ROCK,
  MOCK_TASTE_ROCK,
  MOCK_USER_INFO.rock.displayName,
  'Alex Clone',
  MOCK_USER_INFO.rock.imageUrl,
  MOCK_USER_INFO.rock.imageUrl
)

// --- 中等相似度：搖滾迷 vs 電子樂迷 ---
// 有部分 artist 重疊（Daft Punk 跟 Tame Impala 風格有交集），genre 有一些交叉

export const MOCK_MATCH_MEDIUM: MatchResult = computeMatch(
  MOCK_TASTE_ROCK,
  MOCK_TASTE_ELECTRO,
  MOCK_USER_INFO.rock.displayName,
  MOCK_USER_INFO.electro.displayName,
  MOCK_USER_INFO.rock.imageUrl,
  MOCK_USER_INFO.electro.imageUrl
)

// --- 低相似度：電子樂迷 vs 流行樂迷 ---
// Genre 幾乎不重疊，artist 完全不同，audio profile 有差距

export const MOCK_MATCH_LOW: MatchResult = computeMatch(
  MOCK_TASTE_ELECTRO,
  MOCK_TASTE_POP,
  MOCK_USER_INFO.electro.displayName,
  MOCK_USER_INFO.pop.displayName,
  MOCK_USER_INFO.electro.imageUrl,
  MOCK_USER_INFO.pop.imageUrl
)

// 所有 mock match results
export const ALL_MOCK_MATCHES = {
  high: MOCK_MATCH_HIGH,
  medium: MOCK_MATCH_MEDIUM,
  low: MOCK_MATCH_LOW,
} as const
