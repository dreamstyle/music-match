'use client'

import { Component, type ReactNode, type ErrorInfo } from 'react'
import Button from './Button'

interface ErrorBoundaryProps {
  children: ReactNode
  fallbackMessage?: string
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="text-center space-y-4">
            <p className="text-red-400 text-lg">
              {this.props.fallbackMessage ?? '發生了未預期的錯誤'}
            </p>
            <p className="text-slate-500 text-sm">
              {this.state.error?.message}
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                this.setState({ hasError: false, error: null })
                window.location.reload()
              }}
            >
              重新載入
            </Button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
