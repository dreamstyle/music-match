import Link from 'next/link'
import { Music } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-base text-slate-50 flex items-center justify-center relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 40%, rgba(139, 92, 246, 0.12), transparent 70%)',
        }}
      />

      <div className="relative z-10 text-center px-4 max-w-md mx-auto space-y-6">
        <div className="mx-auto w-20 h-20 rounded-full bg-linear-to-br from-violet-500/20 to-pink-500/20 border border-border-glow flex items-center justify-center">
          <Music className="w-9 h-9 text-violet-400" />
        </div>

        <h1 className="font-display text-7xl md:text-8xl font-extrabold bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent">
          404
        </h1>

        <p className="font-display text-xl md:text-2xl font-bold text-slate-50">
          找不到這首歌
        </p>

        <p className="text-slate-400 text-sm">
          這個頁面可能已經下架，或是從未被收錄過
        </p>

        <Link
          href="/"
          className="inline-block bg-linear-to-br from-violet-500 to-pink-500 text-white font-semibold px-8 py-3 rounded-full shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_20px_rgba(236,72,153,0.3)] transition-all duration-300 hover:scale-105 active:scale-95 text-base"
        >
          回到首頁
        </Link>
      </div>
    </div>
  )
}
