'use client'

import { useEffect, useState } from 'react'
import { Share2 } from 'lucide-react'
import dynamic from 'next/dynamic'
import NavBar from '@/components/ui/NavBar'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import TopArtistsList from '@/components/dashboard/TopArtistsList'
import TopTracksList from '@/components/dashboard/TopTracksList'
import GenreCloud from '@/components/dashboard/GenreCloud'
import DemoGuard from '@/components/auth/DemoGuard'
import { getDemoProfile, getDemoTaste } from '@/lib/storage'
import { getTastePersona } from '@/lib/analysis/taste'
import { ErrorBoundary } from '@/components/ui/ErrorFallback'
import type { UserProfile, MusicTaste } from '@/lib/spotify/types'
import Link from 'next/link'

const TasteChart = dynamic(() => import('@/components/dashboard/TasteChart'), {
  ssr: false,
})

function DemoDashboardContent() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [taste, setTaste] = useState<MusicTaste | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage reads must happen in useEffect to avoid SSR hydration mismatch
    setProfile(getDemoProfile())
    setTaste(getDemoTaste())
  }, [])

  if (!profile || !taste) {
    return null
  }

  return (
    <div className="min-h-screen bg-base text-slate-50">
      <NavBar />

      <ErrorBoundary fallbackMessage="載入 Demo 儀表板時發生錯誤">
        <main className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-8 space-y-8">
          {/* Profile Header */}
          <Card>
            <div className="flex items-center gap-4">
              <Avatar
                src={profile.imageUrl}
                alt={profile.displayName}
                size="lg"
              />
              <div>
                <h1 className="font-display text-2xl md:text-3xl font-bold">
                  {profile.displayName} 的音樂品味
                </h1>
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
              </div>
            </div>
          </Card>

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
            <h2 className="font-display text-xl font-bold mb-6">Genre 分布</h2>
            <GenreCloud genres={taste.topGenres} />
          </Card>

          {/* Audio Profile Radar */}
          <Card>
            <h2 className="font-display text-xl font-bold mb-6">聆聽風格</h2>
            <TasteChart profileA={taste.audioProfile} />
          </Card>

          {/* Compare Preview */}
          <Card className="text-center">
            <Share2 className="w-8 h-8 text-violet-400 mx-auto mb-4" />
            <h2 className="font-display text-xl font-bold mb-2">
              預覽比較功能
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              看看你選的角色跟另一個角色的品味比較結果
            </p>
            <Link href="/demo/match">
              <Button
                variant="primary"
                className="inline-flex items-center gap-2"
              >
                預覽比較功能
              </Button>
            </Link>
          </Card>
        </main>
      </ErrorBoundary>
    </div>
  )
}

export default function DemoDashboardPage() {
  return (
    <DemoGuard>
      <DemoDashboardContent />
    </DemoGuard>
  )
}
