import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import BreakdownChart from '../match/BreakdownChart'
import CommonArtists from '../match/CommonArtists'
import ShareableCard from '../match/ShareableCard'
import type { MatchResult } from '@/lib/spotify/types'

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Music: (props: Record<string, unknown>) => (
    <span data-testid="music-icon" {...props} />
  ),
  Download: (props: Record<string, unknown>) => (
    <span data-testid="download-icon" {...props} />
  ),
}))

// Mock html2canvas
vi.mock('html2canvas', () => ({
  default: vi.fn(() =>
    Promise.resolve({
      toDataURL: () => 'data:image/png;base64,mock',
    })
  ),
}))

// ─── BDD Feature 3: 顯示比較結果 ───

describe('BreakdownChart', () => {
  const breakdown = { genres: 75, artists: 50, audioProfile: 90 }

  it('renders all three breakdown categories', () => {
    render(<BreakdownChart breakdown={breakdown} />)
    expect(screen.getByText('音樂類型')).toBeInTheDocument()
    expect(screen.getByText('共同藝人')).toBeInTheDocument()
    expect(screen.getByText('聆聽風格')).toBeInTheDocument()
  })

  it('shows weight percentages (45%, 40%, 15%)', () => {
    render(<BreakdownChart breakdown={breakdown} />)
    expect(screen.getByText('(45%)')).toBeInTheDocument()
    expect(screen.getByText('(40%)')).toBeInTheDocument()
    expect(screen.getByText('(15%)')).toBeInTheDocument()
  })

  it('shows score values with % sign', () => {
    render(<BreakdownChart breakdown={breakdown} />)
    expect(screen.getByText('75%')).toBeInTheDocument()
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText('90%')).toBeInTheDocument()
  })

  it('renders progress bars with correct width styles', () => {
    const { container } = render(<BreakdownChart breakdown={breakdown} />)
    const bars = container.querySelectorAll('.bg-linear-to-r')
    expect(bars.length).toBe(3)
    expect((bars[0] as HTMLElement).style.width).toBe('75%')
    expect((bars[1] as HTMLElement).style.width).toBe('50%')
    expect((bars[2] as HTMLElement).style.width).toBe('90%')
  })
})

// ─── BDD Feature 3: 共同愛好 ───

describe('CommonArtists', () => {
  it('renders common artist names', () => {
    render(<CommonArtists artists={['Radiohead', 'Bjork']} genres={[]} />)
    expect(screen.getByText('Radiohead')).toBeInTheDocument()
    expect(screen.getByText('Bjork')).toBeInTheDocument()
  })

  it('renders common genre tags', () => {
    render(<CommonArtists artists={[]} genres={['rock', 'pop']} />)
    expect(screen.getByText('rock')).toBeInTheDocument()
    expect(screen.getByText('pop')).toBeInTheDocument()
  })

  it('shows section headers when data exists', () => {
    render(<CommonArtists artists={['A']} genres={['rock']} />)
    expect(screen.getByText('共同藝人')).toBeInTheDocument()
    expect(screen.getByText('共同類型')).toBeInTheDocument()
  })

  it('hides artist section when no common artists', () => {
    render(<CommonArtists artists={[]} genres={['rock']} />)
    expect(screen.queryByText('共同藝人')).not.toBeInTheDocument()
    expect(screen.getByText('共同類型')).toBeInTheDocument()
  })

  it('hides genre section when no common genres', () => {
    render(<CommonArtists artists={['A']} genres={[]} />)
    expect(screen.getByText('共同藝人')).toBeInTheDocument()
    expect(screen.queryByText('共同類型')).not.toBeInTheDocument()
  })

  // BDD Feature 3: 沒有共同藝人時的顯示
  it('shows empty state message when no common artists or genres', () => {
    render(<CommonArtists artists={[]} genres={[]} />)
    expect(screen.getByText(/音樂品味非常獨特/)).toBeInTheDocument()
  })
})

// ─── ShareableCard ───

function makeMatchResult(overrides: Partial<MatchResult> = {}): MatchResult {
  return {
    userA: {
      displayName: 'Alice',
      imageUrl: null,
      topGenres: [{ genre: 'rock', score: 50 }],
      topArtists: [
        {
          id: '1',
          name: 'Radiohead',
          genres: ['rock'],
          popularity: 80,
          imageUrl: null,
        },
      ],
      audioProfile: {
        popularity: 0.7,
        diversity: 0.5,
        mainstream: 0.6,
        freshness: 0.4,
      },
    },
    userB: {
      displayName: 'Bob',
      imageUrl: null,
      topGenres: [{ genre: 'pop', score: 60 }],
      topArtists: [
        {
          id: '2',
          name: 'Taylor Swift',
          genres: ['pop'],
          popularity: 95,
          imageUrl: null,
        },
      ],
      audioProfile: {
        popularity: 0.9,
        diversity: 0.3,
        mainstream: 0.85,
        freshness: 0.3,
      },
    },
    score: 72,
    breakdown: { genres: 60, artists: 50, audioProfile: 80 },
    commonArtists: ['Bjork'],
    commonGenres: ['pop'],
    generatedAt: Date.now(),
    ...overrides,
  }
}

describe('ShareableCard', () => {
  it('renders both user names', () => {
    render(<ShareableCard result={makeMatchResult()} />)
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()
  })

  it('renders the match score with % sign', () => {
    render(<ShareableCard result={makeMatchResult({ score: 72 })} />)
    expect(screen.getByText('72%')).toBeInTheDocument()
  })

  it('renders the score label', () => {
    // score 72 → "品味超合拍，可以一起去音樂祭！"
    render(<ShareableCard result={makeMatchResult({ score: 72 })} />)
    expect(screen.getByText(/音樂祭/)).toBeInTheDocument()
  })

  it('renders VS separator', () => {
    render(<ShareableCard result={makeMatchResult()} />)
    expect(screen.getByText('VS')).toBeInTheDocument()
  })

  it('renders user initials as avatar fallback', () => {
    render(<ShareableCard result={makeMatchResult()} />)
    expect(screen.getByText('A')).toBeInTheDocument()
    expect(screen.getByText('B')).toBeInTheDocument()
  })

  it('shows common artists when present', () => {
    render(
      <ShareableCard
        result={makeMatchResult({ commonArtists: ['Radiohead', 'Bjork'] })}
      />
    )
    expect(screen.getByText('共同最愛')).toBeInTheDocument()
    expect(screen.getByText('Radiohead / Bjork')).toBeInTheDocument()
  })

  it('hides common artists section when empty', () => {
    render(<ShareableCard result={makeMatchResult({ commonArtists: [] })} />)
    expect(screen.queryByText('共同最愛')).not.toBeInTheDocument()
  })

  it('limits common artists display to 3', () => {
    render(
      <ShareableCard
        result={makeMatchResult({
          commonArtists: ['A', 'B', 'C', 'D', 'E'],
        })}
      />
    )
    expect(screen.getByText('A / B / C')).toBeInTheDocument()
  })

  it('renders save button with correct text', () => {
    render(<ShareableCard result={makeMatchResult()} />)
    expect(
      screen.getByRole('button', { name: /儲存結果圖片/ })
    ).toBeInTheDocument()
  })

  it('renders MusicMatch branding', () => {
    render(<ShareableCard result={makeMatchResult()} />)
    expect(screen.getByText('MusicMatch')).toBeInTheDocument()
    expect(screen.getByText('musicmatch.app')).toBeInTheDocument()
  })
})
