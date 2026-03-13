'use client'

import { Music } from 'lucide-react'
import Tooltip from '@/components/ui/Tooltip'
import { getGenreLabel } from '@/lib/genre-labels'

interface CommonArtistsProps {
  artists: string[]
  genres: string[]
}

export default function CommonArtists({ artists, genres }: CommonArtistsProps) {
  return (
    <div className="space-y-6">
      {artists.length > 0 && (
        <div>
          <h4 className="text-sm text-slate-400 mb-3">共同藝人</h4>
          <div className="flex flex-wrap gap-3">
            {artists.map((name) => (
              <div
                key={name}
                className="flex items-center gap-2 bg-surface rounded-xl border border-border-glow px-4 py-2"
              >
                <Music className="w-4 h-4 text-violet-400" />
                <span className="text-slate-50 text-sm">{name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {genres.length > 0 && (
        <div>
          <h4 className="text-sm text-slate-400 mb-3">共同類型</h4>
          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <Tooltip key={genre} content={getGenreLabel(genre)}>
                <span className="inline-flex items-center px-3 py-1 rounded-lg bg-violet-500/15 text-violet-300 text-xs font-medium border border-violet-500/20 capitalize">
                  {genre}
                </span>
              </Tooltip>
            ))}
          </div>
        </div>
      )}

      {artists.length === 0 && genres.length === 0 && (
        <p className="text-slate-500 text-center py-4">
          沒有共同的藝人或類型，你們的音樂品味非常獨特！
        </p>
      )}
    </div>
  )
}
