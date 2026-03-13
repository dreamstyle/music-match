import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SpotifyLoginButton from '../auth/SpotifyLoginButton'

// ─── BDD Feature 1: 使用者從首頁點擊 Spotify 登入按鈕 ───

describe('SpotifyLoginButton', () => {
  beforeEach(() => {
    // Mock window.location
    Object.defineProperty(window, 'location', {
      value: { href: '' },
      writable: true,
    })
  })

  it('renders "用 Spotify 登入" text', () => {
    render(<SpotifyLoginButton />)
    expect(screen.getByText('用 Spotify 登入')).toBeInTheDocument()
  })

  it('renders a button element', () => {
    render(<SpotifyLoginButton />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('renders Spotify SVG icon', () => {
    const { container } = render(<SpotifyLoginButton />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
  })

  it('navigates to /api/auth/login on click', async () => {
    const user = userEvent.setup()
    render(<SpotifyLoginButton />)
    await user.click(screen.getByRole('button'))
    expect(window.location.href).toBe('/api/auth/login')
  })

  it('accepts custom className', () => {
    render(<SpotifyLoginButton className="my-class" />)
    const button = screen.getByRole('button')
    expect(button.className).toContain('my-class')
  })
})
