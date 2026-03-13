'use client'

import Image from 'next/image'
import type { Artist } from '@/lib/spotify/types'

interface TopArtistsListProps {
  artists: Artist[]
}

function ArtistImage({ artist }: { artist: Artist }) {
  if (!artist.imageUrl) {
    return (
      <div className="w-14 h-14 rounded-xl bg-violet-500/20 flex items-center justify-center text-violet-400 font-bold shrink-0">
        {(artist.name || '?').charAt(0)}
      </div>
    )
  }

  return (
    <Image
      src={artist.imageUrl}
      alt={artist.name}
      width={56}
      height={56}
      unoptimized
      className="w-14 h-14 rounded-xl object-cover group-hover:scale-105 transition-transform duration-300 shrink-0"
    />
  )
}

export default function TopArtistsList({ artists }: TopArtistsListProps) {
  if (artists.length === 0) {
    return (
      <p className="text-slate-500 text-center py-4">
        還沒有足夠的聽歌紀錄，多聽一些再來看看吧！
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {artists.slice(0, 10).map((artist, index) => (
        <div
          key={artist.id}
          className="group bg-surface rounded-2xl border border-border-glow p-4 flex items-center gap-4 hover:border-border-glow-hover hover:bg-surface-hover transition-all duration-300"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <ArtistImage artist={artist} />
          <div className="flex-1 min-w-0">
            <p className="text-slate-50 font-medium truncate">{artist.name}</p>
            {(artist.genres ?? []).length > 0 && (
              <p className="text-slate-400 text-sm truncate capitalize">
                {artist.genres.slice(0, 3).join(', ')}
              </p>
            )}
          </div>
          <span className="text-violet-400 font-mono text-lg font-bold">
            #{index + 1}
          </span>
        </div>
      ))}
    </div>
  )
}
