import { z } from 'zod/v4'

const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize'
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token'

const SCOPES = ['user-top-read', 'user-read-private']

function getClientId(): string {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  if (!clientId) {
    throw new Error('SPOTIFY_CLIENT_ID environment variable is not set')
  }
  return clientId
}

function getAppUrl(): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL
  if (!appUrl) {
    throw new Error('NEXT_PUBLIC_APP_URL environment variable is not set')
  }
  return appUrl
}

function getRedirectUri(): string {
  return `${getAppUrl()}/api/auth/callback`
}

/**
 * Generate a cryptographically random string for PKCE code_verifier.
 */
export function generateCodeVerifier(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return base64UrlEncode(array)
}

/**
 * Derive a SHA-256 code_challenge from a code_verifier.
 */
export async function generateCodeChallenge(
  codeVerifier: string
): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(codeVerifier)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return base64UrlEncode(new Uint8Array(digest))
}

function base64UrlEncode(buffer: Uint8Array): string {
  let binary = ''
  for (const byte of buffer) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/**
 * Generate a random state string for CSRF protection.
 */
export function generateState(): string {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  return base64UrlEncode(array)
}

/**
 * Build the Spotify authorization URL with PKCE params.
 */
export function buildAuthorizationUrl(
  codeChallenge: string,
  state: string
): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: getClientId(),
    scope: SCOPES.join(' '),
    redirect_uri: getRedirectUri(),
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    state,
  })

  return `${SPOTIFY_AUTH_URL}?${params.toString()}`
}

// Zod schema for token response validation
const TokenResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  scope: z.string(),
  expires_in: z.number(),
  refresh_token: z.string().optional(),
})

export type TokenResponse = z.infer<typeof TokenResponseSchema>

/**
 * Exchange an authorization code for access token using PKCE.
 */
export async function exchangeCodeForToken(
  code: string,
  codeVerifier: string
): Promise<TokenResponse> {
  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: getRedirectUri(),
      client_id: getClientId(),
      code_verifier: codeVerifier,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    throw new Error(
      `Spotify token exchange failed (${response.status}): ${errorBody}`
    )
  }

  const data = await response.json()
  return TokenResponseSchema.parse(data)
}
