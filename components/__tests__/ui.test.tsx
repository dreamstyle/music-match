import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Avatar from '../ui/Avatar'

describe('Button', () => {
  it('renders with children text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('applies primary variant by default', () => {
    render(<Button>Primary</Button>)
    const button = screen.getByRole('button')
    expect(button.className).toContain('from-violet-500')
  })

  it('applies secondary variant styles', () => {
    render(<Button variant="secondary">Secondary</Button>)
    const button = screen.getByRole('button')
    expect(button.className).toContain('border')
    expect(button.className).toContain('text-violet-400')
  })

  it('applies ghost variant styles', () => {
    render(<Button variant="ghost">Ghost</Button>)
    const button = screen.getByRole('button')
    expect(button.className).toContain('text-slate-400')
  })

  it('renders as disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('calls onClick handler when clicked', async () => {
    const user = userEvent.setup()
    let clicked = false
    render(<Button onClick={() => (clicked = true)}>Click</Button>)
    await user.click(screen.getByRole('button'))
    expect(clicked).toBe(true)
  })

  it('does not fire onClick when disabled', async () => {
    const user = userEvent.setup()
    let clicked = false
    render(
      <Button disabled onClick={() => (clicked = true)}>
        Click
      </Button>
    )
    await user.click(screen.getByRole('button'))
    expect(clicked).toBe(false)
  })

  it('forwards additional className', () => {
    render(<Button className="extra-class">Test</Button>)
    expect(screen.getByRole('button').className).toContain('extra-class')
  })
})

describe('Card', () => {
  it('renders children', () => {
    render(
      <Card>
        <p>Card content</p>
      </Card>
    )
    expect(screen.getByText('Card content')).toBeInTheDocument()
  })

  it('applies standard variant by default', () => {
    const { container } = render(<Card>content</Card>)
    const div = container.firstElementChild as HTMLElement
    expect(div.className).toContain('bg-surface')
    expect(div.className).toContain('rounded-2xl')
  })

  it('applies glass variant styles', () => {
    const { container } = render(<Card variant="glass">content</Card>)
    const div = container.firstElementChild as HTMLElement
    expect(div.className).toContain('backdrop-blur-xl')
  })

  it('forwards additional className', () => {
    const { container } = render(<Card className="custom-class">content</Card>)
    const div = container.firstElementChild as HTMLElement
    expect(div.className).toContain('custom-class')
  })
})

describe('Avatar', () => {
  it('shows fallback initial when src is null', () => {
    render(<Avatar src={null} alt="Nate" />)
    expect(screen.getByText('N')).toBeInTheDocument()
  })

  it('shows aria-label on fallback avatar', () => {
    render(<Avatar src={null} alt="Test User" />)
    expect(screen.getByLabelText('Test User')).toBeInTheDocument()
  })

  it('uppercases the first letter in fallback', () => {
    render(<Avatar src={null} alt="alice" />)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('renders image when src is provided', () => {
    render(<Avatar src="https://example.com/photo.jpg" alt="User" />)
    const img = screen.getByAltText('User')
    expect(img).toBeInTheDocument()
    expect(img.tagName.toLowerCase()).toBe('img')
  })

  it('applies size classes', () => {
    const { container } = render(<Avatar src={null} alt="A" size="lg" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('w-20')
    expect(el.className).toContain('h-20')
  })

  it('applies sm size', () => {
    const { container } = render(<Avatar src={null} alt="A" size="sm" />)
    const el = container.firstElementChild as HTMLElement
    expect(el.className).toContain('w-10')
    expect(el.className).toContain('h-10')
  })
})
