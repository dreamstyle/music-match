'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { isDemoMode } from '@/lib/storage'

interface DemoGuardProps {
  children: React.ReactNode
}

export default function DemoGuard({ children }: DemoGuardProps) {
  const router = useRouter()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (!isDemoMode()) {
      router.push('/')
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage check must happen in useEffect to avoid SSR hydration mismatch
      setIsReady(true)
    }
  }, [router])

  if (!isReady) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  return <>{children}</>
}
