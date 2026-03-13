import { NextRequest, NextResponse } from 'next/server'
import { fetchUserProfile } from '@/lib/spotify/client'
import {
  extractAccessToken,
  errorResponse,
  handleApiError,
} from '@/lib/api-utils'

export async function GET(request: NextRequest) {
  const accessToken = extractAccessToken(request)
  if (!accessToken) {
    return errorResponse('Missing or invalid Authorization header', 401)
  }

  try {
    const profile = await fetchUserProfile(accessToken)

    return NextResponse.json({
      id: profile.id,
      displayName: profile.display_name ?? 'Unknown',
      imageUrl: profile.images[0]?.url ?? null,
    })
  } catch (error) {
    return handleApiError(error)
  }
}
