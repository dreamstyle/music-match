import { describe, it, expect } from 'vitest'
import { getGenreLabel, GENRE_LABELS } from '../genre-labels'

describe('getGenreLabel', () => {
  it('returns Chinese label for known genre', () => {
    expect(getGenreLabel('dream pop')).toBe('夢幻流行')
    expect(getGenreLabel('k-pop')).toBe('韓國流行')
    expect(getGenreLabel('mandopop')).toBe('華語流行')
  })

  it('is case-insensitive', () => {
    expect(getGenreLabel('Dream Pop')).toBe('夢幻流行')
    expect(getGenreLabel('K-POP')).toBe('韓國流行')
  })

  it('returns null for unknown genre', () => {
    expect(getGenreLabel('some-obscure-genre')).toBeNull()
    expect(getGenreLabel('')).toBeNull()
  })

  it('has entries for all demo data genres', () => {
    const demoGenres = [
      'mandopop',
      'c-pop',
      'taiwanese pop',
      'dance pop',
      'electropop',
      'pop rock',
      'indie pop',
      'taiwanese rock',
      'cantopop',
      'singer-songwriter',
      'ballad',
      'folk pop',
      'art pop',
      'taiwanese indie',
      'blues rock',
      'k-pop',
      'k-pop girl group',
      'k-pop boy group',
      'pop',
      'r&b',
      'hip hop',
      'edm',
      'teen pop',
      'korean pop',
      'bubblegum pop',
      'indie rock',
      'post-punk',
      'noise rock',
      'dream pop',
      'math rock',
      'punk rock',
      'experimental',
      'shoegaze',
      'folk rock',
      'post-rock',
      'taiwanese hip hop',
      'taiwanese folk',
    ]
    for (const genre of demoGenres) {
      expect(
        getGenreLabel(genre),
        `Missing label for "${genre}"`
      ).not.toBeNull()
    }
  })

  it('GENRE_LABELS is a non-empty Record', () => {
    expect(Object.keys(GENRE_LABELS).length).toBeGreaterThan(40)
  })
})
