import type { ReactNode, HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'standard' | 'glass'
  children: ReactNode
}

export default function Card({
  variant = 'standard',
  className = '',
  children,
  ...props
}: CardProps) {
  const base =
    variant === 'glass'
      ? 'bg-surface/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6 shadow-2xl'
      : 'bg-surface rounded-2xl border border-border-glow p-6 md:p-8 hover:border-border-glow-hover hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all duration-300'

  return (
    <div className={`${base} ${className}`} {...props}>
      {children}
    </div>
  )
}
