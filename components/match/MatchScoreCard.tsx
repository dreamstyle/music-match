'use client'

import { useEffect, useState, useRef } from 'react'
import { getScoreLabel } from '@/lib/analysis/similarity'

interface MatchScoreCardProps {
  score: number
}

export default function MatchScoreCard({ score }: MatchScoreCardProps) {
  const [displayScore, setDisplayScore] = useState(0)
  const frameRef = useRef<number>(0)

  useEffect(() => {
    const duration = 1500
    const start = performance.now()

    function animate(now: number) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayScore(Math.round(eased * score))

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      }
    }

    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [score])

  const circumference = 2 * Math.PI * 120
  const strokeDashoffset = circumference - (circumference * displayScore) / 100

  const isWarm = score >= 50
  const glowColor = isWarm
    ? 'rgba(236, 72, 153, 0.15)'
    : 'rgba(6, 182, 212, 0.15)'

  return (
    <div className="text-center py-8">
      <div
        className="relative inline-flex items-center justify-center"
        style={{
          filter: `drop-shadow(0 0 40px ${glowColor})`,
        }}
      >
        <svg width="280" height="280" viewBox="0 0 280 280">
          <circle
            cx="140"
            cy="140"
            r="120"
            fill="none"
            stroke="rgba(139, 92, 246, 0.1)"
            strokeWidth="8"
          />
          <defs>
            <linearGradient
              id="scoreGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <circle
            cx="140"
            cy="140"
            r="120"
            fill="none"
            stroke="url(#scoreGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 140 140)"
            className="transition-all duration-100"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-7xl md:text-8xl font-bold bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent">
            {displayScore}
          </span>
          <span className="font-mono text-3xl font-bold text-violet-400">
            %
          </span>
        </div>
      </div>
      <p className="text-slate-400 mt-4 text-lg">{getScoreLabel(score)}</p>
    </div>
  )
}
