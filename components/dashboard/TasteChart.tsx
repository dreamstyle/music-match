'use client'

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts'
import type { AudioProfile } from '@/lib/spotify/types'

interface TasteChartProps {
  profileA: AudioProfile
  profileB?: AudioProfile
  nameA?: string
  nameB?: string
}

const DIMENSION_LABELS: Record<keyof AudioProfile, string> = {
  popularity: '流行度',
  diversity: '探索度',
  mainstream: '主流性',
  freshness: '新鮮度',
}

export default function TasteChart({
  profileA,
  profileB,
  nameA = '你',
  nameB = '對方',
}: TasteChartProps) {
  const keys = Object.keys(DIMENSION_LABELS) as (keyof AudioProfile)[]

  const data = keys.map((key) => ({
    dimension: DIMENSION_LABELS[key],
    [nameA]: Math.round(profileA[key] * 100),
    ...(profileB ? { [nameB]: Math.round(profileB[key] * 100) } : {}),
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data}>
        <PolarGrid stroke="rgba(139, 92, 246, 0.2)" />
        <PolarAngleAxis
          dataKey="dimension"
          tick={{ fill: '#94A3B8', fontSize: 12 }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          tick={false}
          axisLine={false}
        />
        <Radar
          name={nameA}
          dataKey={nameA}
          stroke="#8B5CF6"
          fill="#8B5CF6"
          fillOpacity={0.3}
        />
        {profileB && (
          <Radar
            name={nameB}
            dataKey={nameB}
            stroke="#EC4899"
            fill="#EC4899"
            fillOpacity={0.3}
          />
        )}
      </RadarChart>
    </ResponsiveContainer>
  )
}
