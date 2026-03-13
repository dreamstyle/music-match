import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod/v4'
import { fetchTopArtists } from '@/lib/spotify/client'
import {
  extractAccessToken,
  errorResponse,
  handleApiError,
} from '@/lib/api-utils'
import type { TimeRange } from '@/lib/spotify/types'

const QuerySchema = z.object({
  time_range: z
    .enum(['short_term', 'medium_term', 'long_term'])
    .optional()
    .default('medium_term'),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
})

export async function GET(request: NextRequest) {
  const accessToken = extractAccessToken(request)
  if (!accessToken) {
    return errorResponse('Missing or invalid Authorization header', 401)
  }

  const searchParams = Object.fromEntries(request.nextUrl.searchParams)
  const parsed = QuerySchema.safeParse(searchParams)

  if (!parsed.success) {
    return errorResponse(
      'Invalid query parameters',
      400,
      z.prettifyError(parsed.error)
    )
  }

  try {
    const { time_range, limit } = parsed.data
    const artists = await fetchTopArtists(
      accessToken,
      time_range as TimeRange,
      limit
    )

    return NextResponse.json({
      artists: artists.map((artist) => ({
        id: artist.id,
        name: artist.name,
        genres: artist.genres,
        popularity: artist.popularity,
        imageUrl: artist.images[0]?.url ?? null,
      })),
      total: artists.length,
    })
  } catch (error) {
    return handleApiError(error)
  }
}
