import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import TopArtistsList from '../dashboard/TopArtistsList'
import TopTracksList from '../dashboard/TopTracksList'
import GenreCloud from '../dashboard/GenreCloud'
import type { Artist, Track, GenreScore } from '@/lib/spotify/types'

// Mock next/image
vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />
  },
}))

function makeArtist(
  id: string,
  name: string,
  genres: string[] = ['rock']
): Artist {
  return { id, name, genres, popularity: 50, imageUrl: null }
}

function makeTrack(
  id: string,
  name: string,
  artistNames: string[] = ['Artist']
): Track {
  return { id, name, artistNames, previewUrl: null, albumImageUrl: null }
}

// ─── BDD Feature 2: 顯示 Top Artists 排行 ───

describe('TopArtistsList', () => {
  it('renders up to 10 artists', () => {
    const artists = Array.from({ length: 15 }, (_, i) =>
      makeArtist(`a${i}`, `Artist ${i}`)
    )
    render(<TopArtistsList artists={artists} />)
    // Only 10 should render
    expect(screen.getAllByText(/^Artist \d+$/).length).toBe(10)
  })

  it('displays artist name and genres', () => {
    render(
      <TopArtistsList
        artists={[makeArtist('1', 'Radiohead', ['alt rock', 'art rock'])]}
      />
    )
    expect(screen.getByText('Radiohead')).toBeInTheDocument()
    expect(screen.getByText('alt rock, art rock')).toBeInTheDocument()
  })

  it('shows ranking numbers starting at #1', () => {
    render(
      <TopArtistsList
        artists={[makeArtist('1', 'First'), makeArtist('2', 'Second')]}
      />
    )
    expect(screen.getByText('#1')).toBeInTheDocument()
    expect(screen.getByText('#2')).toBeInTheDocument()
  })

  it('hides genre text when artist has no genres', () => {
    render(<TopArtistsList artists={[makeArtist('1', 'No Genre', [])]} />)
    expect(screen.getByText('No Genre')).toBeInTheDocument()
    // Genre line should not render when genres array is empty
    expect(screen.queryByText('Unknown')).not.toBeInTheDocument()
  })

  it('shows fallback initial when artist has no image', () => {
    render(<TopArtistsList artists={[makeArtist('1', 'Bjork')]} />)
    expect(screen.getByText('B')).toBeInTheDocument()
  })

  it('renders artist image when imageUrl is provided', () => {
    const artist: Artist = {
      id: '1',
      name: 'With Image',
      genres: ['pop'],
      popularity: 80,
      imageUrl: 'https://example.com/photo.jpg',
    }
    render(<TopArtistsList artists={[artist]} />)
    expect(screen.getByAltText('With Image')).toBeInTheDocument()
  })

  it('renders empty state message when no artists provided', () => {
    render(<TopArtistsList artists={[]} />)
    expect(screen.getByText(/還沒有足夠的聽歌紀錄/)).toBeInTheDocument()
  })
})

// ─── BDD Feature 2: 顯示 Top Tracks 排行 ───

describe('TopTracksList', () => {
  it('renders up to 10 tracks', () => {
    const tracks = Array.from({ length: 15 }, (_, i) =>
      makeTrack(`t${i}`, `Track ${i}`)
    )
    render(<TopTracksList tracks={tracks} />)
    expect(screen.getAllByText(/^Track \d+$/).length).toBe(10)
  })

  it('displays track name and artist names', () => {
    render(
      <TopTracksList
        tracks={[makeTrack('1', 'Bohemian Rhapsody', ['Queen'])]}
      />
    )
    expect(screen.getByText('Bohemian Rhapsody')).toBeInTheDocument()
    expect(screen.getByText('Queen')).toBeInTheDocument()
  })

  it('shows ranking numbers starting at #1', () => {
    render(
      <TopTracksList
        tracks={[makeTrack('1', 'First'), makeTrack('2', 'Second')]}
      />
    )
    expect(screen.getByText('#1')).toBeInTheDocument()
    expect(screen.getByText('#2')).toBeInTheDocument()
  })

  it('shows fallback icon when track has no album image', () => {
    const { container } = render(
      <TopTracksList tracks={[makeTrack('1', 'No Cover')]} />
    )
    // Music icon fallback should render (lucide svg)
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('renders album image when albumImageUrl is provided', () => {
    const track: Track = {
      id: '1',
      name: 'With Cover',
      artistNames: ['Artist'],
      previewUrl: null,
      albumImageUrl: 'https://example.com/cover.jpg',
    }
    render(<TopTracksList tracks={[track]} />)
    expect(screen.getByAltText('With Cover')).toBeInTheDocument()
  })

  it('renders empty state message when no tracks provided', () => {
    render(<TopTracksList tracks={[]} />)
    expect(screen.getByText(/還沒有足夠的聽歌紀錄/)).toBeInTheDocument()
  })

  it('gracefully handles tracks without albumImageUrl field (legacy data)', () => {
    // Simulate old data that doesn't have albumImageUrl
    const legacyTrack = {
      id: '1',
      name: 'Legacy',
      artistNames: ['Old'],
      previewUrl: null,
    } as Track
    const { container } = render(<TopTracksList tracks={[legacyTrack]} />)
    // Should render fallback icon, not crash
    expect(container.querySelector('svg')).toBeInTheDocument()
    expect(screen.getByText('Legacy')).toBeInTheDocument()
  })
})

// ─── BDD Feature 2: 顯示 Genre 分布 ───

describe('GenreCloud', () => {
  it('renders genre tags', () => {
    const genres: GenreScore[] = [
      { genre: 'rock', score: 60 },
      { genre: 'pop', score: 30 },
    ]
    render(<GenreCloud genres={genres} />)
    expect(screen.getAllByText('rock').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('pop').length).toBeGreaterThanOrEqual(1)
  })

  it('shows score percentages in bar chart', () => {
    const genres: GenreScore[] = [{ genre: 'jazz', score: 42 }]
    render(<GenreCloud genres={genres} />)
    expect(screen.getByText('42%')).toBeInTheDocument()
  })

  it('limits display to top 10 genres', () => {
    const genres: GenreScore[] = Array.from({ length: 15 }, (_, i) => ({
      genre: `genre-${i}`,
      score: 100 - i * 5,
    }))
    render(<GenreCloud genres={genres} />)
    // Should not find genre-10 through genre-14
    expect(screen.queryByText('genre-10')).not.toBeInTheDocument()
  })

  it('renders empty state message when no genres', () => {
    render(<GenreCloud genres={[]} />)
    expect(screen.getByText(/曲風資料目前無法取得/)).toBeInTheDocument()
  })
})
