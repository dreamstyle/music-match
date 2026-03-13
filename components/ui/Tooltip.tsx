'use client'

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useId,
  type ReactNode,
} from 'react'

interface TooltipProps {
  content: ReactNode
  children: ReactNode
  placement?: 'top' | 'bottom'
  delay?: number
}

export default function Tooltip({
  content,
  children,
  placement = 'top',
  delay = 300,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isTouchMode, setIsTouchMode] = useState(false)
  const showTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const triggerRef = useRef<HTMLSpanElement>(null)
  const tooltipId = useId()

  const hasContent = content != null

  const clearTimers = useCallback(() => {
    if (showTimeout.current) {
      clearTimeout(showTimeout.current)
      showTimeout.current = null
    }
    if (hideTimeout.current) {
      clearTimeout(hideTimeout.current)
      hideTimeout.current = null
    }
  }, [])

  const show = useCallback(() => {
    clearTimers()
    showTimeout.current = setTimeout(() => setIsVisible(true), delay)
  }, [delay, clearTimers])

  const showImmediate = useCallback(() => {
    clearTimers()
    setIsVisible(true)
  }, [clearTimers])

  const hide = useCallback(() => {
    clearTimers()
    hideTimeout.current = setTimeout(() => setIsVisible(false), 150)
  }, [clearTimers])

  const hideImmediate = useCallback(() => {
    clearTimers()
    setIsVisible(false)
  }, [clearTimers])

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return
      show()
    },
    [show]
  )

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return
      hide()
    },
    [hide]
  )

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') return
    setIsTouchMode(true)
    setIsVisible((prev) => !prev)
  }, [])

  const handleFocus = useCallback(() => {
    showImmediate()
  }, [showImmediate])

  const handleBlur = useCallback(() => {
    hideImmediate()
  }, [hideImmediate])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        hideImmediate()
      }
    },
    [hideImmediate]
  )

  // Touch outside closes tooltip
  useEffect(() => {
    if (!isTouchMode || !isVisible) return

    function handleTouchOutside(e: PointerEvent) {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsVisible(false)
        setIsTouchMode(false)
      }
    }

    document.addEventListener('pointerdown', handleTouchOutside)
    return () => document.removeEventListener('pointerdown', handleTouchOutside)
  }, [isTouchMode, isVisible])

  // Cleanup timers on unmount
  useEffect(() => {
    return () => clearTimers()
  }, [clearTimers])

  // No content → render children only, no tooltip behavior
  if (!hasContent) {
    return <>{children}</>
  }

  const isTop = placement === 'top'

  return (
    <span
      ref={triggerRef}
      className="relative inline-flex"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      aria-describedby={isVisible ? tooltipId : undefined}
      tabIndex={0}
    >
      {children}

      {isVisible && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`
            absolute z-50 left-1/2 -translate-x-1/2
            ${isTop ? 'bottom-full mb-2' : 'top-full mt-2'}
            max-w-48 px-3 py-1.5 rounded-lg
            bg-surface-hover border border-violet-500/30
            text-slate-200 text-xs font-medium text-center whitespace-nowrap
            shadow-lg shadow-black/40
            animate-tooltip-in
            motion-reduce:animate-none
          `}
        >
          {content}

          {/* Arrow */}
          <span
            className={`
              absolute left-1/2 -translate-x-1/2
              w-0 h-0
              ${
                isTop
                  ? 'top-full border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-surface-hover'
                  : 'bottom-full border-l-[6px] border-r-[6px] border-b-[6px] border-l-transparent border-r-transparent border-b-surface-hover'
              }
            `}
          />
        </span>
      )}
    </span>
  )
}
