'use client'

import Image from 'next/image'
import { Music } from 'lucide-react'
import type { Track } from '@/lib/spotify/types'

interface TopTracksListProps {
  tracks: Track[]
}

function TrackImage({ track }: { track: Track }) {
  const imageUrl = track.albumImageUrl ?? null

  if (!imageUrl) {
    return (
      <div className="w-14 h-14 rounded-lg bg-violet-500/20 flex items-center justify-center text-violet-400 shrink-0">
        <Music className="w-6 h-6" />
      </div>
    )
  }

  return (
    <Image
      src={imageUrl}
      alt={track.name}
      width={56}
      height={56}
      unoptimized
      className="w-14 h-14 rounded-lg object-cover group-hover:scale-105 transition-transform duration-300 shrink-0"
    />
  )
}

export default function TopTracksList({ tracks }: TopTracksListProps) {
  if (tracks.length === 0) {
    return (
      <p className="text-slate-500 text-center py-4">
        還沒有足夠的聽歌紀錄，多聽一些再來看看吧！
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {tracks.slice(0, 10).map((track, index) => (
        <div
          key={track.id}
          className="group bg-surface rounded-2xl border border-border-glow p-4 flex items-center gap-4 hover:border-border-glow-hover hover:bg-surface-hover transition-all duration-300"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <TrackImage track={track} />
          <div className="flex-1 min-w-0">
            <p className="text-slate-50 font-medium truncate">{track.name}</p>
            <p className="text-slate-400 text-sm truncate">
              {(track.artistNames ?? []).join(', ') || 'Unknown'}
            </p>
          </div>
          <span className="text-violet-400 font-mono text-lg font-bold">
            #{index + 1}
          </span>
        </div>
      ))}
    </div>
  )
}
