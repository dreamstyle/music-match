'use client'

import { useState, useCallback } from 'react'
import { Link2, Copy, Share2 } from 'lucide-react'
import dynamic from 'next/dynamic'
import NavBar from '@/components/ui/NavBar'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import TopArtistsList from '@/components/dashboard/TopArtistsList'
import TopTracksList from '@/components/dashboard/TopTracksList'
import GenreCloud from '@/components/dashboard/GenreCloud'
import AuthGuard from '@/components/auth/AuthGuard'
import { useSpotifyAuth } from '@/hooks/useSpotifyAuth'
import { useMusicTaste } from '@/hooks/useMusicTaste'
import { buildShareUrl } from '@/lib/analysis/share'
import { getTastePersona } from '@/lib/analysis/taste'
import { ErrorBoundary } from '@/components/ui/ErrorFallback'
import type { TimeRange } from '@/lib/spotify/types'

const TasteChart = dynamic(() => import('@/components/dashboard/TasteChart'), {
  ssr: false,
})

const TIME_RANGE_OPTIONS: { label: string; value: TimeRange }[] = [
  { label: '4 週', value: 'short_term' },
  { label: '6 個月', value: 'medium_term' },
  { label: '全部時間', value: 'long_term' },
]

function DashboardContent() {
  const { user } = useSpotifyAuth()
  const { taste, isAnalyzing, analyze } = useMusicTaste()
  const [timeRange, setTimeRange] = useState<TimeRange>('medium_term')
  const [copied, setCopied] = useState(false)

  const handleTimeRangeChange = useCallback(
    (range: TimeRange) => {
      setTimeRange(range)
      if (user) {
        analyze(user.accessToken, user.id, range)
      }
    },
    [user, analyze]
  )

  const handleCopyShareLink = useCallback(async () => {
    if (!taste) return
    try {
      const url = buildShareUrl(taste)
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard API may fail on non-HTTPS or unfocused windows
    }
  }, [taste])

  if (!user) {
    return null
  }

  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-slate-400">正在分析...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base text-slate-50">
      <NavBar />

      <ErrorBoundary fallbackMessage="載入儀表板時發生錯誤">
        <main className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-8 space-y-8">
          {/* Profile Header */}
          <Card>
            <div className="flex items-center gap-4">
              <Avatar src={user.imageUrl} alt={user.displayName} size="lg" />
              <div>
                <h1 className="font-display text-2xl md:text-3xl font-bold">
                  {user.displayName} 的音樂品味
                </h1>
                {taste && (
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-linear-to-br from-violet-500 to-pink-500 text-white text-sm font-bold shadow-[0_0_20px_rgba(139,92,246,0.3)]">
                      {getTastePersona(
                        taste.audioProfile,
                        taste.topGenres.length
                      )}
                    </span>
                    <span className="text-slate-400 text-sm">
                      已分析 {taste.topTracks.length} 首歌、
                      {taste.topArtists.length} 位藝人
                    </span>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Time Range Tabs */}
          <div className="flex gap-1 bg-surface rounded-xl p-1 w-fit">
            {TIME_RANGE_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => handleTimeRangeChange(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  timeRange === option.value
                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {taste && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Artists */}
                <Card>
                  <h2 className="font-display text-xl font-bold mb-6">
                    Top Artists
                  </h2>
                  <TopArtistsList artists={taste.topArtists} />
                </Card>

                {/* Top Tracks */}
                <Card>
                  <h2 className="font-display text-xl font-bold mb-6">
                    Top Tracks
                  </h2>
                  <TopTracksList tracks={taste.topTracks} />
                </Card>
              </div>

              {/* Genre Distribution */}
              <Card>
                <h2 className="font-display text-xl font-bold mb-6">
                  Genre 分布
                </h2>
                <GenreCloud genres={taste.topGenres} />
              </Card>

              {/* Audio Profile Radar */}
              <Card>
                <h2 className="font-display text-xl font-bold mb-6">
                  聆聽風格
                </h2>
                <TasteChart profileA={taste.audioProfile} />
              </Card>

              {/* Share Section */}
              <Card className="text-center">
                <Share2 className="w-8 h-8 text-violet-400 mx-auto mb-4" />
                <h2 className="font-display text-xl font-bold mb-2">
                  分享你的音樂檔案
                </h2>
                <p className="text-slate-400 text-sm mb-6">
                  產生比較連結，邀請朋友一起比較音樂品味
                </p>
                <Button
                  variant="primary"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-2"
                >
                  {copied ? (
                    <>
                      <Copy className="w-4 h-4" />
                      已複製！
                    </>
                  ) : (
                    <>
                      <Link2 className="w-4 h-4" />
                      產生比較連結
                    </>
                  )}
                </Button>
              </Card>
            </>
          )}
        </main>
      </ErrorBoundary>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  )
}
