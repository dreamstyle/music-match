'use client'

import { useEffect } from 'react'
import { Music, Disc3, GitCompare } from 'lucide-react'
import NavBar from '@/components/ui/NavBar'
import Tooltip from '@/components/ui/Tooltip'
import SpotifyLoginButton from '@/components/auth/SpotifyLoginButton'
import DemoSelector from '@/components/auth/DemoSelector'
import { clearDemo } from '@/lib/storage'
import { getGenreLabel } from '@/lib/genre-labels'

const STEPS = [
  {
    icon: Disc3,
    title: '連結 Spotify',
    description: '安全地連結你的 Spotify 帳號',
  },
  {
    icon: Music,
    title: '分析品味',
    description: '我們會分析你的聽歌紀錄和偏好',
  },
  {
    icon: GitCompare,
    title: '比較分享',
    description: '跟朋友比較品味，分享有趣結果',
  },
]

const FLOATING_ALBUMS = [
  {
    top: '15%',
    left: '8%',
    size: 'w-16 h-16 md:w-20 md:h-20',
    delay: '0s',
    rotation: '-12deg',
  },
  {
    top: '25%',
    right: '10%',
    size: 'w-14 h-14 md:w-18 md:h-18',
    delay: '1s',
    rotation: '8deg',
  },
  {
    bottom: '30%',
    left: '5%',
    size: 'w-12 h-12 md:w-16 md:h-16',
    delay: '2s',
    rotation: '15deg',
  },
  {
    bottom: '20%',
    right: '8%',
    size: 'w-16 h-16 md:w-20 md:h-20',
    delay: '3s',
    rotation: '-8deg',
  },
]

export default function LandingPage() {
  useEffect(() => {
    clearDemo()
  }, [])

  return (
    <div className="min-h-screen bg-base text-slate-50">
      <NavBar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(139, 92, 246, 0.15), transparent 70%)',
          }}
        />

        {/* Floating album placeholders */}
        {FLOATING_ALBUMS.map((album, i) => (
          <div
            key={i}
            className={`absolute ${album.size} rounded-xl bg-surface border border-border-glow animate-float opacity-40 hidden md:block`}
            style={{
              top: album.top,
              left: album.left,
              right: album.right,
              bottom: album.bottom,
              animationDelay: album.delay,
              transform: `rotate(${album.rotation})`,
            }}
          >
            <div className="w-full h-full rounded-xl bg-linear-to-br from-violet-500/20 to-pink-500/20 flex items-center justify-center">
              <Music className="w-6 h-6 text-violet-400/50" />
            </div>
          </div>
        ))}

        <div className="relative z-10 text-center px-4 max-w-2xl mx-auto">
          <h1 className="font-display text-5xl md:text-7xl font-extrabold mb-6">
            <span className="bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent">
              你的音樂品味，
            </span>
            <br />
            <span className="text-slate-50">有多獨特？</span>
          </h1>

          <p className="text-slate-400 text-lg md:text-xl max-w-md mx-auto mb-10">
            探索你的聽歌 DNA，跟朋友比較音樂品味
          </p>

          <div className="flex flex-col items-center gap-2">
            <SpotifyLoginButton />
            <DemoSelector />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 md:py-24 px-4 md:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-center mb-16">
            <span className="bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent">
              三步驟
            </span>
            發現你的音樂靈魂
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              return (
                <div key={step.title} className="text-center space-y-4">
                  <div className="mx-auto w-16 h-16 rounded-full bg-linear-to-br from-violet-500 to-pink-500 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="text-slate-500 font-mono text-sm">
                    Step {index + 1}
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-50">
                    {step.title}
                  </h3>
                  <p className="text-slate-400 text-sm max-w-xs mx-auto">
                    {step.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Preview Section */}
      <section className="py-16 md:py-24 px-4 md:px-8 lg:px-16">
        <div className="max-w-4xl mx-auto">
          <div
            className="bg-surface rounded-2xl border border-border-glow p-8 md:p-12 text-center hover:border-border-glow-hover transition-all duration-500"
            style={{ transform: 'perspective(1000px) rotateY(-2deg)' }}
          >
            <div className="space-y-6">
              <div className="flex justify-center items-center gap-6">
                <div className="w-16 h-16 rounded-full bg-violet-500/20 border-2 border-violet-500 flex items-center justify-center text-violet-400 font-bold text-xl">
                  A
                </div>
                <span className="text-2xl font-bold bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent">
                  VS
                </span>
                <div className="w-16 h-16 rounded-full bg-pink-500/20 border-2 border-pink-500 flex items-center justify-center text-pink-400 font-bold text-xl">
                  B
                </div>
              </div>
              <div className="font-mono text-6xl md:text-7xl font-bold bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent">
                87%
              </div>
              <p className="text-slate-400">品味超合拍，可以一起去音樂祭！</p>
              <div className="flex flex-wrap justify-center gap-2">
                {['indie pop', 'alt rock', 'dream pop'].map((genre) => (
                  <Tooltip key={genre} content={getGenreLabel(genre)}>
                    <span className="inline-flex items-center px-3 py-1 rounded-lg bg-violet-500/15 text-violet-300 text-xs font-medium border border-violet-500/20 capitalize">
                      {genre}
                    </span>
                  </Tooltip>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-16 md:py-24 px-4 text-center relative">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 100%, rgba(236, 72, 153, 0.1), transparent 70%)',
          }}
        />
        <div className="relative z-10">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
            準備好了嗎？
          </h2>
          <p className="text-slate-400 mb-8">
            探索你的音樂品味，跟朋友分享結果
          </p>
          <div className="flex flex-col items-center gap-2">
            <SpotifyLoginButton />
            <DemoSelector />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-slate-500 text-sm">
        <div className="flex items-center justify-center gap-2">
          <Music className="w-4 h-4" />
          <span>MusicMatch</span>
        </div>
      </footer>
    </div>
  )
}
