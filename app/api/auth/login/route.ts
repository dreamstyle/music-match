import { NextResponse } from 'next/server'
import {
  generateCodeVerifier,
  generateCodeChallenge,
  generateState,
  buildAuthorizationUrl,
} from '@/lib/spotify/auth'

export async function GET() {
  const codeVerifier = generateCodeVerifier()
  const state = generateState()
  const codeChallenge = await generateCodeChallenge(codeVerifier)
  const authUrl = buildAuthorizationUrl(codeChallenge, state)

  const response = NextResponse.redirect(authUrl)

  response.cookies.set('spotify_code_verifier', codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600,
    path: '/',
  })

  response.cookies.set('spotify_auth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600,
    path: '/',
  })

  return response
}
