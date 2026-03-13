'use client'

import { useState, useCallback } from 'react'
import type { MusicTaste, TimeRange } from '@/lib/spotify/types'
import { fetchTopArtists, fetchTopTracks } from '@/lib/spotify/client'
import { buildMusicTaste } from '@/lib/analysis/taste'
import { getMusicTaste, setMusicTaste } from '@/lib/storage'

const LOADING_MESSAGES = [
  '正在讀取你的 Top Artists...',
  '分析你的音樂類型偏好...',
  '計算你的獨特品味指數...',
  '即將完成！',
]

export function useMusicTaste() {
  const [taste, setTaste] = useState<MusicTaste | null>(() => getMusicTaste())
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0])
  const [error, setError] = useState<string | null>(null)

  const analyze = useCallback(
    async (
      accessToken: string,
      userId: string,
      timeRange: TimeRange = 'medium_term'
    ) => {
      setIsAnalyzing(true)
      setProgress(0)
      setError(null)

      try {
        setLoadingMessage(LOADING_MESSAGES[0])
        setProgress(20)
        const artists = await fetchTopArtists(accessToken, timeRange)

        setLoadingMessage(LOADING_MESSAGES[1])
        setProgress(40)
        const tracks = await fetchTopTracks(accessToken, timeRange)

        setLoadingMessage(LOADING_MESSAGES[2])
        setProgress(70)

        setLoadingMessage(LOADING_MESSAGES[3])
        setProgress(90)
        const musicTaste = buildMusicTaste(userId, artists, tracks)

        setMusicTaste(musicTaste)
        setTaste(musicTaste)
        setProgress(100)

        return musicTaste
      } catch (err) {
        const message = err instanceof Error ? err.message : '分析失敗，請重試'
        setError(message)
        return null
      } finally {
        setIsAnalyzing(false)
      }
    },
    []
  )

  return {
    taste,
    isAnalyzing,
    progress,
    loadingMessage,
    error,
    analyze,
  }
}
