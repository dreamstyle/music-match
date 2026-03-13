import { describe, it, expect } from 'vitest'
import { extractAccessToken, errorResponse, handleApiError } from '../api-utils'

describe('extractAccessToken', () => {
  it('extracts token from valid Bearer header', () => {
    const request = new Request('http://localhost', {
      headers: { Authorization: 'Bearer test-token-123' },
    })
    expect(extractAccessToken(request)).toBe('test-token-123')
  })

  it('returns null when no Authorization header', () => {
    const request = new Request('http://localhost')
    expect(extractAccessToken(request)).toBeNull()
  })

  it('returns null for non-Bearer auth scheme', () => {
    const request = new Request('http://localhost', {
      headers: { Authorization: 'Basic dXNlcjpwYXNz' },
    })
    expect(extractAccessToken(request)).toBeNull()
  })

  it('returns null for empty Bearer value', () => {
    const request = new Request('http://localhost', {
      headers: { Authorization: 'Bearer ' },
    })
    // Empty token after "Bearer " is treated as no token
    expect(extractAccessToken(request)).toBeNull()
  })
})

describe('errorResponse', () => {
  it('creates a JSON error response with correct status', async () => {
    const response = errorResponse('Not found', 404)
    expect(response.status).toBe(404)

    const body = await response.json()
    expect(body.error).toBe('Not found')
  })

  it('includes details when provided', async () => {
    const response = errorResponse('Bad request', 400, 'Missing field')
    const body = await response.json()
    expect(body.details).toBe('Missing field')
  })
})

describe('handleApiError', () => {
  it('returns 401 for Spotify 401 error', async () => {
    const error = new Error('Spotify API error (401): Unauthorized')
    const response = handleApiError(error)
    expect(response.status).toBe(401)
  })

  it('returns 429 for Spotify rate limit error', async () => {
    const error = new Error('Spotify API error (429): Too many requests')
    const response = handleApiError(error)
    expect(response.status).toBe(429)
  })

  it('returns Spotify status code for other Spotify errors', async () => {
    const error = new Error('Spotify API error (403): Forbidden')
    const response = handleApiError(error)
    expect(response.status).toBe(403)
  })

  it('returns 500 for non-Spotify errors', async () => {
    const error = new Error('Something went wrong')
    const response = handleApiError(error)
    expect(response.status).toBe(500)
  })

  it('returns 500 for non-Error values', async () => {
    const response = handleApiError('string error')
    expect(response.status).toBe(500)
  })
})
