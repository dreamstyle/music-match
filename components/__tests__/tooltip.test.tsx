import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import Tooltip from '../ui/Tooltip'

beforeEach(() => {
  vi.useFakeTimers()
})

describe('Tooltip', () => {
  it('renders children without tooltip when content is null', () => {
    render(
      <Tooltip content={null}>
        <span>Tag</span>
      </Tooltip>
    )
    expect(screen.getByText('Tag')).toBeInTheDocument()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('does not show tooltip initially', () => {
    render(
      <Tooltip content="翻譯">
        <span>genre</span>
      </Tooltip>
    )
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('shows tooltip on focus (keyboard a11y)', () => {
    render(
      <Tooltip content="獨立搖滾">
        <span>indie rock</span>
      </Tooltip>
    )
    const trigger = screen.getByText('indie rock').closest('span[tabindex]')!
    act(() => {
      fireEvent.focus(trigger)
    })
    expect(screen.getByRole('tooltip')).toHaveTextContent('獨立搖滾')
  })

  it('hides tooltip on blur', () => {
    render(
      <Tooltip content="獨立搖滾">
        <span>indie rock</span>
      </Tooltip>
    )
    const trigger = screen.getByText('indie rock').closest('span[tabindex]')!
    act(() => {
      fireEvent.focus(trigger)
    })
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    act(() => {
      fireEvent.blur(trigger)
    })
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('hides tooltip on Escape key', () => {
    render(
      <Tooltip content="夢幻流行">
        <span>dream pop</span>
      </Tooltip>
    )
    const trigger = screen.getByText('dream pop').closest('span[tabindex]')!
    act(() => {
      fireEvent.focus(trigger)
    })
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    act(() => {
      fireEvent.keyDown(trigger, { key: 'Escape' })
    })
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('has correct aria-describedby when visible', () => {
    render(
      <Tooltip content="流行">
        <span>pop</span>
      </Tooltip>
    )
    const trigger = screen.getByText('pop').closest('span[tabindex]')!

    // Not visible → no aria-describedby
    expect(trigger).not.toHaveAttribute('aria-describedby')

    act(() => {
      fireEvent.focus(trigger)
    })

    // Visible → has aria-describedby pointing to tooltip id
    const tooltipId = trigger.getAttribute('aria-describedby')
    expect(tooltipId).toBeTruthy()
    expect(screen.getByRole('tooltip').id).toBe(tooltipId)
  })

  it('renders with bottom placement', () => {
    render(
      <Tooltip content="嘻哈" placement="bottom">
        <span>hip hop</span>
      </Tooltip>
    )
    const trigger = screen.getByText('hip hop').closest('span[tabindex]')!
    act(() => {
      fireEvent.focus(trigger)
    })
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.className).toContain('top-full')
  })

  it('renders with top placement by default', () => {
    render(
      <Tooltip content="嘻哈">
        <span>hip hop</span>
      </Tooltip>
    )
    const trigger = screen.getByText('hip hop').closest('span[tabindex]')!
    act(() => {
      fireEvent.focus(trigger)
    })
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.className).toContain('bottom-full')
  })

  it('accepts ReactNode as content', () => {
    render(
      <Tooltip content={<strong>粗體翻譯</strong>}>
        <span>tag</span>
      </Tooltip>
    )
    const trigger = screen.getByText('tag').closest('span[tabindex]')!
    act(() => {
      fireEvent.focus(trigger)
    })
    expect(screen.getByText('粗體翻譯')).toBeInTheDocument()
  })
})
