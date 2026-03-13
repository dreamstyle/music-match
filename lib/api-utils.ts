import { NextResponse } from 'next/server'

export interface ApiErrorResponse {
  error: string
  details?: string
}

/**
 * Create a standardized error response.
 */
export function errorResponse(
  message: string,
  status: number,
  details?: string
): NextResponse<ApiErrorResponse> {
  return NextResponse.json({ error: message, details }, { status })
}

/**
 * Extract Bearer token from Authorization header.
 */
export function extractAccessToken(request: Request): string | null {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  return authHeader.slice(7)
}

/**
 * Handle errors from Spotify API calls or other sources.
 * Parses Spotify error status codes from error messages.
 */
export function handleApiError(error: unknown): NextResponse<ApiErrorResponse> {
  if (error instanceof Error) {
    // Parse Spotify API error status from message pattern: "Spotify API error (STATUS): ..."
    const statusMatch = error.message.match(/Spotify API error \((\d+)\)/)
    if (statusMatch) {
      const statusCode = parseInt(statusMatch[1], 10)
      if (statusCode === 401) {
        return errorResponse('Spotify token expired or invalid', 401)
      }
      if (statusCode === 429) {
        return errorResponse(
          'Spotify rate limit exceeded, try again later',
          429
        )
      }
      return errorResponse('Spotify API error', statusCode, error.message)
    }

    console.error('Unexpected error:', error)
    return errorResponse('Internal server error', 500, error.message)
  }

  console.error('Unknown error:', error)
  return errorResponse('Internal server error', 500)
}
