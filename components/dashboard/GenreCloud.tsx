'use client'

import Tooltip from '@/components/ui/Tooltip'
import { getGenreLabel } from '@/lib/genre-labels'
import type { GenreScore } from '@/lib/spotify/types'

interface GenreCloudProps {
  genres: GenreScore[]
}

export default function GenreCloud({ genres }: GenreCloudProps) {
  if (!genres || genres.length === 0) {
    return (
      <p className="text-slate-500 text-center py-4">
        曲風資料目前無法取得（Spotify API 限制），但不影響其他分析功能！
      </p>
    )
  }

  const topGenres = genres.slice(0, 10)
  const maxScore = topGenres[0]?.score ?? 1

  return (
    <div className="space-y-6">
      <p className="text-slate-500 text-xs">根據你的聽歌紀錄分析出的音樂風格</p>

      <div className="flex flex-wrap gap-2">
        {topGenres.map((genre) => (
          <Tooltip key={genre.genre} content={getGenreLabel(genre.genre)}>
            <span className="inline-flex items-center px-3 py-1 rounded-lg bg-violet-500/15 text-violet-300 text-xs font-medium border border-violet-500/20 capitalize">
              {genre.genre}
            </span>
          </Tooltip>
        ))}
      </div>

      <div className="space-y-3">
        {topGenres.map((genre) => (
          <div key={genre.genre} className="space-y-1">
            <div className="flex justify-between text-sm">
              <Tooltip content={getGenreLabel(genre.genre)}>
                <span className="text-slate-300 capitalize">{genre.genre}</span>
              </Tooltip>
              <span className="text-slate-400">{genre.score}%</span>
            </div>
            <div className="h-2 bg-surface rounded-full overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-violet-500 to-pink-500 rounded-full transition-all duration-700"
                style={{ width: `${(genre.score / maxScore) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
