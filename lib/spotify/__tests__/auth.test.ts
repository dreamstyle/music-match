import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  generateCodeVerifier,
  generateCodeChallenge,
  generateState,
  buildAuthorizationUrl,
  exchangeCodeForToken,
} from '../auth'

// ─── Feature 1: Spotify 登入與授權 (BDD Scenarios) ───

describe('generateCodeVerifier', () => {
  it('produces a non-empty string', () => {
    const verifier = generateCodeVerifier()
    expect(verifier).toBeTruthy()
    expect(typeof verifier).toBe('string')
  })

  it('produces URL-safe base64 (no +, /, or = chars)', () => {
    const verifier = generateCodeVerifier()
    expect(verifier).not.toMatch(/[+/=]/)
  })

  it('generates different values on each call', () => {
    const a = generateCodeVerifier()
    const b = generateCodeVerifier()
    expect(a).not.toBe(b)
  })

  it('has sufficient length for cryptographic security (>= 43 chars)', () => {
    // 32 bytes base64url-encoded = 43 chars
    const verifier = generateCodeVerifier()
    expect(verifier.length).toBeGreaterThanOrEqual(43)
  })
})

describe('generateCodeChallenge', () => {
  it('produces a non-empty base64url string from a verifier', async () => {
    const verifier = generateCodeVerifier()
    const challenge = await generateCodeChallenge(verifier)
    expect(challenge).toBeTruthy()
    expect(typeof challenge).toBe('string')
  })

  it('produces URL-safe base64 (no +, /, or = chars)', async () => {
    const challenge = await generateCodeChallenge('test-verifier')
    expect(challenge).not.toMatch(/[+/=]/)
  })

  it('produces deterministic output for the same input', async () => {
    const verifier = 'fixed-verifier-for-test'
    const a = await generateCodeChallenge(verifier)
    const b = await generateCodeChallenge(verifier)
    expect(a).toBe(b)
  })

  it('produces different challenges for different verifiers', async () => {
    const a = await generateCodeChallenge('verifier-one')
    const b = await generateCodeChallenge('verifier-two')
    expect(a).not.toBe(b)
  })

  it('uses SHA-256 (challenge differs from verifier)', async () => {
    const verifier = 'my-code-verifier'
    const challenge = await generateCodeChallenge(verifier)
    expect(challenge).not.toBe(verifier)
  })
})

describe('generateState', () => {
  it('produces a non-empty string', () => {
    const state = generateState()
    expect(state).toBeTruthy()
    expect(typeof state).toBe('string')
  })

  it('produces URL-safe base64 (no +, /, or = chars)', () => {
    const state = generateState()
    expect(state).not.toMatch(/[+/=]/)
  })

  it('generates different values on each call (CSRF uniqueness)', () => {
    const a = generateState()
    const b = generateState()
    expect(a).not.toBe(b)
  })

  it('has sufficient length (>= 22 chars from 16 bytes)', () => {
    const state = generateState()
    expect(state.length).toBeGreaterThanOrEqual(22)
  })
})

describe('buildAuthorizationUrl', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      SPOTIFY_CLIENT_ID: 'test-client-id-123',
      NEXT_PUBLIC_APP_URL: 'https://musicmatch.app',
    }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('starts with Spotify authorization endpoint', () => {
    const url = buildAuthorizationUrl('challenge123', 'state456')
    expect(url).toMatch(/^https:\/\/accounts\.spotify\.com\/authorize\?/)
  })

  it('includes response_type=code', () => {
    const url = buildAuthorizationUrl('challenge123', 'state456')
    const params = new URL(url).searchParams
    expect(params.get('response_type')).toBe('code')
  })

  it('includes the client_id from env', () => {
    const url = buildAuthorizationUrl('challenge123', 'state456')
    const params = new URL(url).searchParams
    expect(params.get('client_id')).toBe('test-client-id-123')
  })

  it('includes required scopes: user-top-read and user-read-private', () => {
    const url = buildAuthorizationUrl('challenge123', 'state456')
    const params = new URL(url).searchParams
    const scope = params.get('scope') ?? ''
    expect(scope).toContain('user-top-read')
    expect(scope).toContain('user-read-private')
  })

  it('includes redirect_uri pointing to /api/auth/callback', () => {
    const url = buildAuthorizationUrl('challenge123', 'state456')
    const params = new URL(url).searchParams
    expect(params.get('redirect_uri')).toBe(
      'https://musicmatch.app/api/auth/callback'
    )
  })

  it('includes code_challenge_method=S256 for PKCE', () => {
    const url = buildAuthorizationUrl('challenge123', 'state456')
    const params = new URL(url).searchParams
    expect(params.get('code_challenge_method')).toBe('S256')
  })

  it('includes the code_challenge parameter', () => {
    const url = buildAuthorizationUrl('my-challenge', 'state456')
    const params = new URL(url).searchParams
    expect(params.get('code_challenge')).toBe('my-challenge')
  })

  it('includes the state parameter for CSRF protection', () => {
    const url = buildAuthorizationUrl('challenge123', 'my-state')
    const params = new URL(url).searchParams
    expect(params.get('state')).toBe('my-state')
  })

  it('throws when SPOTIFY_CLIENT_ID is missing', () => {
    delete process.env.SPOTIFY_CLIENT_ID
    expect(() => buildAuthorizationUrl('c', 's')).toThrow('SPOTIFY_CLIENT_ID')
  })

  it('throws when NEXT_PUBLIC_APP_URL is missing', () => {
    delete process.env.NEXT_PUBLIC_APP_URL
    expect(() => buildAuthorizationUrl('c', 's')).toThrow('NEXT_PUBLIC_APP_URL')
  })
})

describe('exchangeCodeForToken', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      SPOTIFY_CLIENT_ID: 'test-client-id-123',
      NEXT_PUBLIC_APP_URL: 'https://musicmatch.app',
    }
  })

  afterEach(() => {
    process.env = originalEnv
    vi.restoreAllMocks()
  })

  it('sends correct params and returns parsed token response', async () => {
    const mockTokenData = {
      access_token: 'mock-access-token',
      token_type: 'Bearer',
      scope: 'user-top-read user-read-private',
      expires_in: 3600,
      refresh_token: 'mock-refresh-token',
    }

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockTokenData), { status: 200 })
      )

    const result = await exchangeCodeForToken('auth-code-123', 'verifier-abc')

    expect(fetchSpy).toHaveBeenCalledOnce()
    const [url, options] = fetchSpy.mock.calls[0]
    expect(url).toBe('https://accounts.spotify.com/api/token')
    expect(options?.method).toBe('POST')

    const body = new URLSearchParams(options?.body as string)
    expect(body.get('grant_type')).toBe('authorization_code')
    expect(body.get('code')).toBe('auth-code-123')
    expect(body.get('code_verifier')).toBe('verifier-abc')
    expect(body.get('client_id')).toBe('test-client-id-123')
    expect(body.get('redirect_uri')).toBe(
      'https://musicmatch.app/api/auth/callback'
    )

    expect(result.access_token).toBe('mock-access-token')
    expect(result.token_type).toBe('Bearer')
    expect(result.expires_in).toBe(3600)
  })

  it('throws on non-ok response from Spotify', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Bad Request', { status: 400 })
    )

    await expect(exchangeCodeForToken('bad-code', 'verifier')).rejects.toThrow(
      'Spotify token exchange failed (400)'
    )
  })

  it('throws on invalid token response schema (missing access_token)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ token_type: 'Bearer' }), { status: 200 })
    )

    await expect(exchangeCodeForToken('code', 'verifier')).rejects.toThrow()
  })

  it('handles token response without optional refresh_token', async () => {
    const mockTokenData = {
      access_token: 'token-no-refresh',
      token_type: 'Bearer',
      scope: 'user-top-read',
      expires_in: 3600,
    }

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockTokenData), { status: 200 })
    )

    const result = await exchangeCodeForToken('code', 'verifier')
    expect(result.access_token).toBe('token-no-refresh')
    expect(result.refresh_token).toBeUndefined()
  })
})
