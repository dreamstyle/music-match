'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Music } from 'lucide-react'
import {
  fetchUserProfile,
  fetchTopArtists,
  fetchTopTracks,
} from '@/lib/spotify/client'
import { buildMusicTaste } from '@/lib/analysis/taste'
import { setUserProfile, setMusicTaste } from '@/lib/storage'

const LOADING_MESSAGES = [
  '正在讀取你的 Top Artists...',
  '分析你的音樂類型偏好...',
  '計算你的獨特品味指數...',
  '即將完成！',
]

function CallbackContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const accessToken = searchParams.get('access_token')
  const expiresIn = searchParams.get('expires_in')
  const [progress, setProgress] = useState(0)
  const [messageIndex, setMessageIndex] = useState(0)
  const [error, setError] = useState<string | null>(
    !accessToken || !expiresIn ? '缺少驗證資訊，請重新登入' : null
  )

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((i) => (i + 1) % LOADING_MESSAGES.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!accessToken || !expiresIn) {
      return
    }

    const token = accessToken
    const expires = expiresIn
    let cancelled = false

    async function analyzeAndRedirect() {
      try {
        if (cancelled) return
        setProgress(10)
        const spotifyProfile = await fetchUserProfile(token)

        if (cancelled) return
        const userProfile = {
          id: spotifyProfile.id,
          displayName: spotifyProfile.display_name ?? 'Music Lover',
          imageUrl: spotifyProfile.images?.[0]?.url ?? null,
          accessToken: token,
          tokenExpiresAt: Date.now() + Number(expires) * 1000,
        }
        setUserProfile(userProfile)

        setProgress(30)
        const artists = await fetchTopArtists(token)

        if (cancelled) return
        setProgress(50)
        const tracks = await fetchTopTracks(token)

        if (cancelled) return
        setProgress(85)
        const taste = buildMusicTaste(spotifyProfile.id, artists, tracks)
        setMusicTaste(taste)

        setProgress(100)
        router.replace('/dashboard')
      } catch (err) {
        if (cancelled) return
        console.error('Analysis error:', err)
        setError('分析過程中發生錯誤，請重新登入')
      }
    }

    analyzeAndRedirect()
    return () => {
      cancelled = true
    }
  }, [accessToken, expiresIn, router])

  if (error) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <Link
            href="/"
            className="text-violet-400 hover:text-violet-300 underline"
          >
            回到首頁
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-base flex items-center justify-center">
      <div className="text-center space-y-8">
        <div className="flex justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <Music
              key={i}
              className="w-8 h-8 text-violet-400 animate-bounce"
              style={{ animationDelay: `${i * 200}ms` }}
            />
          ))}
        </div>

        <h2 className="font-display text-2xl font-bold text-slate-50">
          正在分析你的音樂品味...
        </h2>

        <div className="w-80 mx-auto">
          <div className="h-2 bg-surface rounded-full overflow-hidden">
            <div
              className="h-full bg-linear-to-r from-violet-500 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-slate-400 text-sm mt-3">
            {LOADING_MESSAGES[messageIndex]}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-base flex items-center justify-center">
          <Music className="w-8 h-8 text-violet-400 animate-pulse" />
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  )
}
