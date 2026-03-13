import { NextRequest, NextResponse } from 'next/server'
import { exchangeCodeForToken } from '@/lib/spotify/auth'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  if (error) {
    return NextResponse.redirect(`${appUrl}/?error=${error}`)
  }

  if (!code || !state) {
    return NextResponse.redirect(`${appUrl}/?error=missing_params`)
  }

  const storedState = request.cookies.get('spotify_auth_state')?.value
  if (state !== storedState) {
    return NextResponse.redirect(`${appUrl}/?error=state_mismatch`)
  }

  const codeVerifier = request.cookies.get('spotify_code_verifier')?.value
  if (!codeVerifier) {
    return NextResponse.redirect(`${appUrl}/?error=missing_verifier`)
  }

  try {
    const tokenData = await exchangeCodeForToken(code, codeVerifier)

    const callbackUrl = new URL(`${appUrl}/auth/callback`)
    callbackUrl.searchParams.set('access_token', tokenData.access_token)
    callbackUrl.searchParams.set('expires_in', String(tokenData.expires_in))

    const response = NextResponse.redirect(callbackUrl)

    response.cookies.delete('spotify_code_verifier')
    response.cookies.delete('spotify_auth_state')

    return response
  } catch (err) {
    console.error('Token exchange error:', err)
    return NextResponse.redirect(`${appUrl}/?error=token_exchange_failed`)
  }
}
