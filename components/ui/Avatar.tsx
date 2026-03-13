'use client'

import { useState } from 'react'
import Image from 'next/image'

interface AvatarProps {
  src: string | null
  alt: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: 'w-10 h-10',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
}

function AvatarFallback({
  alt,
  sizeClass,
  className,
}: {
  alt: string
  sizeClass: string
  className: string
}) {
  return (
    <div
      className={`${sizeClass} rounded-full bg-violet-500/20 border-2 border-violet-500 flex items-center justify-center text-violet-400 font-bold ${className}`}
      aria-label={alt}
    >
      {(alt || '?').charAt(0).toUpperCase()}
    </div>
  )
}

export default function Avatar({
  src,
  alt,
  size = 'md',
  className = '',
}: AvatarProps) {
  const sizeClass = sizeMap[size]
  const [hasError, setHasError] = useState(false)

  if (!src || hasError) {
    return (
      <AvatarFallback alt={alt} sizeClass={sizeClass} className={className} />
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={80}
      height={80}
      unoptimized
      className={`${sizeClass} rounded-full border-2 border-violet-500 object-cover ${className}`}
      onError={() => setHasError(true)}
    />
  )
}
