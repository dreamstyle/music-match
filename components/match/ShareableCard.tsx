'use client'

import { useRef, useState, useCallback } from 'react'
import html2canvas from 'html2canvas'
import { Download } from 'lucide-react'
import Button from '@/components/ui/Button'
import type { MatchResult } from '@/lib/spotify/types'
import { getScoreLabel } from '@/lib/analysis/similarity'

interface ShareableCardProps {
  result: MatchResult
}

export default function ShareableCard({ result }: ShareableCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const handleSaveImage = useCallback(async () => {
    if (!cardRef.current) return
    setIsGenerating(true)

    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0F0F1A',
        scale: 2,
        useCORS: true,
        logging: false,
      })

      const link = document.createElement('a')
      link.download = `musicmatch-${result.userA.displayName}-vs-${result.userB.displayName}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      console.error('Failed to generate image:', err)
    } finally {
      setIsGenerating(false)
    }
  }, [result])

  return (
    <div className="space-y-4">
      {/* The shareable card */}
      <div
        ref={cardRef}
        className="w-full max-w-lg mx-auto aspect-square rounded-2xl overflow-hidden"
        style={{
          background:
            'linear-gradient(135deg, #0F0F1A 0%, #1A1A2E 50%, #0F0F1A 100%)',
        }}
      >
        <div className="w-full h-full flex flex-col items-center justify-between p-8 relative">
          {/* Background glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                result.score >= 50
                  ? 'radial-gradient(ellipse at 50% 40%, rgba(236, 72, 153, 0.15), transparent 70%)'
                  : 'radial-gradient(ellipse at 50% 40%, rgba(6, 182, 212, 0.15), transparent 70%)',
            }}
          />

          {/* Brand */}
          <div className="relative z-10 text-center">
            <p className="text-violet-400 font-display font-bold text-lg tracking-wide">
              MusicMatch
            </p>
          </div>

          {/* Avatars */}
          <div className="relative z-10 flex items-center gap-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-violet-500/20 border-2 border-violet-500 flex items-center justify-center text-violet-400 font-bold text-xl">
                {(result.userA.displayName || '?').charAt(0)}
              </div>
              <p className="text-slate-50 text-sm font-medium mt-2 max-w-[80px] truncate">
                {result.userA.displayName || 'User A'}
              </p>
            </div>

            <span className="text-lg font-bold bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent">
              VS
            </span>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-pink-500/20 border-2 border-pink-500 flex items-center justify-center text-pink-400 font-bold text-xl">
                {(result.userB.displayName || '?').charAt(0)}
              </div>
              <p className="text-slate-50 text-sm font-medium mt-2 max-w-[80px] truncate">
                {result.userB.displayName || 'User B'}
              </p>
            </div>
          </div>

          {/* Score */}
          <div className="relative z-10 text-center">
            <div className="font-mono text-7xl font-bold bg-linear-to-br from-violet-500 to-pink-500 bg-clip-text text-transparent">
              {result.score}%
            </div>
            <p className="text-slate-400 text-sm mt-1">
              {getScoreLabel(result.score)}
            </p>
          </div>

          {/* Common artists */}
          <div className="relative z-10 text-center">
            {result.commonArtists.length > 0 && (
              <div>
                <p className="text-slate-500 text-xs mb-2">共同最愛</p>
                <p className="text-slate-300 text-sm">
                  {result.commonArtists.slice(0, 3).join(' / ')}
                </p>
              </div>
            )}
          </div>

          {/* Watermark */}
          <div className="relative z-10">
            <p className="text-slate-600 text-xs">musicmatch.app</p>
          </div>
        </div>
      </div>

      {/* Save button */}
      <div className="text-center">
        <Button
          variant="secondary"
          onClick={handleSaveImage}
          disabled={isGenerating}
          className="inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {isGenerating ? '產生中...' : '儲存結果圖片'}
        </Button>
      </div>
    </div>
  )
}
