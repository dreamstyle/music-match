'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles } from 'lucide-react'
import Button from '@/components/ui/Button'
import { DEMO_CHARACTERS, type DemoCharacter } from '@/lib/demo/data'
import { setDemoProfile, setDemoTaste } from '@/lib/storage'

export default function DemoSelector() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  const handleSelect = (character: DemoCharacter) => {
    setDemoProfile(character.profile)
    setDemoTaste(character.taste)
    router.push('/demo/dashboard')
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="mt-4 inline-flex items-center gap-2 text-slate-400 hover:text-slate-300 transition-colors text-sm cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>
          沒有 Spotify？
          <span className="text-violet-400 hover:text-violet-300 ml-1 underline underline-offset-2">
            體驗 Demo
          </span>
        </span>
      </button>
    )
  }

  return (
    <div className="mt-8 w-full max-w-2xl mx-auto">
      <p className="text-slate-400 text-sm text-center mb-4">
        選擇一個角色體驗完整功能
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {DEMO_CHARACTERS.map((character) => (
          <button
            key={character.id}
            onClick={() => handleSelect(character)}
            className="group bg-surface rounded-2xl border border-border-glow p-5 text-left hover:border-violet-500/50 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-all duration-300 cursor-pointer"
          >
            <div className="text-3xl mb-3">{character.emoji}</div>
            <h3 className="font-display text-base font-bold text-slate-50 group-hover:text-violet-400 transition-colors">
              {character.label}
            </h3>
            <p className="text-slate-500 text-xs mt-1 leading-relaxed">
              {character.subtitle}
            </p>
          </button>
        ))}
      </div>
      <div className="text-center mt-4">
        <Button variant="ghost" onClick={() => setIsOpen(false)}>
          取消
        </Button>
      </div>
    </div>
  )
}
