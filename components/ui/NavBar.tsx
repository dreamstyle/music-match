'use client'

import Link from 'next/link'
import { Music } from 'lucide-react'
import Button from './Button'
import { useSpotifyAuth } from '@/hooks/useSpotifyAuth'

export default function NavBar() {
  const { isAuthenticated, isDemo, login, logout, exitDemo } = useSpotifyAuth()

  return (
    <nav className="sticky top-0 z-50 bg-base/80 backdrop-blur-lg border-b border-white/5 h-16 flex items-center">
      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 lg:px-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-slate-50 font-display font-bold text-xl"
        >
          <Music className="w-6 h-6 text-violet-400" />
          MusicMatch
        </Link>

        <div className="flex items-center gap-4">
          {isDemo ? (
            <>
              <span className="text-xs px-2 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25 font-medium">
                Demo Mode
              </span>
              <Button variant="ghost" onClick={exitDemo}>
                結束 Demo
              </Button>
              <Button
                variant="primary"
                onClick={login}
                className="text-sm px-6 py-2"
              >
                用 Spotify 登入
              </Button>
            </>
          ) : isAuthenticated ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm text-slate-400 hover:text-slate-50 transition-colors"
              >
                我的檔案
              </Link>
              <Button variant="ghost" onClick={logout}>
                登出
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              onClick={login}
              className="text-sm px-6 py-2"
            >
              用 Spotify 登入
            </Button>
          )}
        </div>
      </div>
    </nav>
  )
}
