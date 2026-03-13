import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  children: ReactNode
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-linear-to-br from-violet-500 to-pink-500 text-white font-semibold px-8 py-3 rounded-full shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_20px_rgba(236,72,153,0.3)] transition-all duration-300 hover:scale-105 active:scale-95 text-base',
  secondary:
    'bg-transparent border border-border-glow text-violet-400 px-6 py-2.5 rounded-full hover:border-border-glow-hover hover:bg-violet-500/10 transition-all duration-300 text-sm font-medium',
  ghost:
    'text-slate-400 hover:text-slate-50 px-4 py-2 rounded-lg hover:bg-white/5 transition-all duration-200 text-sm',
}

export default function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`cursor-pointer ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
