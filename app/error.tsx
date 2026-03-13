'use client'

import Link from 'next/link'
import { Music } from 'lucide-react'

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen bg-base text-slate-50 flex items-center justify-center relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 40%, rgba(236, 72, 153, 0.1), transparent 70%)',
        }}
      />

      <div className="relative z-10 text-center px-4 max-w-md mx-auto space-y-6">
        <div className="mx-auto w-20 h-20 rounded-full bg-linear-to-br from-violet-500/20 to-pink-500/20 border border-border-glow flex items-center justify-center">
          <Music className="w-9 h-9 text-pink-400" />
        </div>

        <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-50">
          發生了一些問題
        </h1>

        <p className="text-slate-400 text-sm">
          播放清單似乎出了點狀況，請再試一次
        </p>

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={reset}
            className="bg-linear-to-br from-violet-500 to-pink-500 text-white font-semibold px-8 py-3 rounded-full shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_20px_rgba(236,72,153,0.3)] transition-all duration-300 hover:scale-105 active:scale-95 text-base"
          >
            重試
          </button>

          <Link
            href="/"
            className="text-slate-400 hover:text-slate-50 px-4 py-2 rounded-lg hover:bg-white/5 transition-all duration-200 text-sm"
          >
            回到首頁
          </Link>
        </div>
      </div>
    </div>
  )
}
