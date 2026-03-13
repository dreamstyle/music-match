'use client'

interface BreakdownChartProps {
  breakdown: {
    genres: number
    artists: number
    audioProfile: number
  }
}

const LABELS = {
  genres: '音樂類型',
  artists: '共同藝人',
  audioProfile: '聆聽風格',
}

const WEIGHTS = {
  genres: '45%',
  artists: '40%',
  audioProfile: '15%',
}

export default function BreakdownChart({ breakdown }: BreakdownChartProps) {
  const entries = Object.entries(breakdown) as [keyof typeof LABELS, number][]

  return (
    <div className="space-y-4">
      {entries.map(([key, value]) => (
        <div key={key} className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-300">
              {LABELS[key]}{' '}
              <span className="text-slate-500">({WEIGHTS[key]})</span>
            </span>
            <span className="text-violet-400 font-mono font-bold">
              {value}%
            </span>
          </div>
          <div className="h-3 bg-surface rounded-full overflow-hidden">
            <div
              className="h-full bg-linear-to-r from-violet-500 to-pink-500 rounded-full transition-all duration-1000"
              style={{ width: `${value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
