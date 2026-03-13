'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { RefreshCw } from 'lucide-react'
import dynamic from 'next/dynamic'
import NavBar from '@/components/ui/NavBar'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Tooltip from '@/components/ui/Tooltip'
import MatchScoreCard from '@/components/match/MatchScoreCard'
import BreakdownChart from '@/components/match/BreakdownChart'
import CommonArtists from '@/components/match/CommonArtists'
import DemoGuard from '@/components/auth/DemoGuard'
import { getDemoProfile, getDemoTaste } from '@/lib/storage'
import { computeMatch } from '@/lib/analysis/similarity'
import { DEMO_CHARACTERS } from '@/lib/demo/data'
import { getGenreLabel } from '@/lib/genre-labels'
import { ErrorBoundary } from '@/components/ui/ErrorFallback'
import type { MatchResult } from '@/lib/spotify/types'

const TasteChart = dynamic(() => import('@/components/dashboard/TasteChart'), {
  ssr: false,
})

function DemoMatchContent() {
  const router = useRouter()
  const [result, setResult] = useState<MatchResult | null>(null)

  useEffect(() => {
    const profile = getDemoProfile()
    const taste = getDemoTaste()
    if (!profile || !taste) return

    // Pick another demo character to compare with
    const other = DEMO_CHARACTERS.find((c) => c.id !== profile.id)
    if (!other) return

    const matchResult = computeMatch(
      taste,
      other.taste,
      profile.displayName,
      other.profile.displayName,
      profile.imageUrl,
      other.profile.imageUrl
    )

    // eslint-disable-next-line react-hooks/set-state-in-effect -- computed from sessionStorage reads in useEffect
    setResult(matchResult)
  }, [])

  if (!result) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base text-slate-50">
      <NavBar />

      <ErrorBoundary fallbackMessage="載入 Demo 比較結果時發生錯誤">
        <main className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8">
          {/* Comparison Header */}
          <Card className="text-center">
            <div className="flex justify-center items-center gap-6 md:gap-10 mb-6">
              <div className="text-center">
                <Avatar
                  src={result.userA.imageUrl}
                  alt={result.userA.displayName}
                  size="lg"
                />
                <p className="text-slate-50 font-medium mt-2">
                  {result.userA.displayName}
                </p>
              </div>

              <span className="text-2xl md:text-3xl font-bold bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent animate-pulse-slow">
                VS
              </span>

              <div className="text-center">
                <Avatar
                  src={result.userB.imageUrl}
                  alt={result.userB.displayName}
                  size="lg"
                />
                <p className="text-slate-50 font-medium mt-2">
                  {result.userB.displayName}
                </p>
              </div>
            </div>

            {/* Score */}
            <MatchScoreCard score={result.score} />
          </Card>

          {/* Breakdown */}
          <Card>
            <h2 className="font-display text-xl font-bold mb-6">分數細項</h2>
            <BreakdownChart breakdown={result.breakdown} />
          </Card>

          {/* Common Interests */}
          <Card>
            <h2 className="font-display text-xl font-bold mb-6">共同愛好</h2>
            <CommonArtists
              artists={result.commonArtists}
              genres={result.commonGenres}
            />
          </Card>

          {/* Radar Chart */}
          <Card>
            <h2 className="font-display text-xl font-bold mb-6">風格雷達圖</h2>
            <TasteChart
              profileA={result.userA.audioProfile}
              profileB={result.userB.audioProfile}
              nameA={result.userA.displayName}
              nameB={result.userB.displayName}
            />
          </Card>

          {/* Unique Tastes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <h3 className="font-display text-lg font-bold mb-4">
                {result.userA.displayName} 的獨特品味
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.userA.topGenres
                  .filter((g) => !result.commonGenres.includes(g.genre))
                  .slice(0, 6)
                  .map((g) => (
                    <Tooltip key={g.genre} content={getGenreLabel(g.genre)}>
                      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-violet-500/15 text-violet-300 text-xs font-medium border border-violet-500/20 capitalize">
                        {g.genre}
                      </span>
                    </Tooltip>
                  ))}
              </div>
            </Card>

            <Card>
              <h3 className="font-display text-lg font-bold mb-4">
                {result.userB.displayName} 的獨特品味
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.userB.topGenres
                  .filter((g) => !result.commonGenres.includes(g.genre))
                  .slice(0, 6)
                  .map((g) => (
                    <Tooltip key={g.genre} content={getGenreLabel(g.genre)}>
                      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-pink-500/15 text-pink-300 text-xs font-medium border border-pink-500/20 capitalize">
                        {g.genre}
                      </span>
                    </Tooltip>
                  ))}
              </div>
            </Card>
          </div>

          {/* Actions */}
          <Card className="text-center">
            <Button
              variant="secondary"
              onClick={() => router.push('/demo/dashboard')}
              className="inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              回到 Demo 檔案
            </Button>
          </Card>
        </main>
      </ErrorBoundary>
    </div>
  )
}

export default function DemoMatchPage() {
  return (
    <DemoGuard>
      <DemoMatchContent />
    </DemoGuard>
  )
}
