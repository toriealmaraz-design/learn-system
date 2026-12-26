import { useEffect, useRef } from 'react'
import lottie, { type AnimationItem } from 'lottie-web'
import animationData from '../assets/brand-loader.lottie.json'
import './loader.css'

type LoaderProps = {
  label?: string
  size?: 'sm' | 'md' | 'lg'
  full?: boolean
}

export function Loader({ label = 'Loading...', size = 'md', full = false }: LoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let anim: AnimationItem | undefined
    try {
      anim = lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: !reduce,
        autoplay: !reduce,
        animationData: animationData as unknown as object,
      })
      if (reduce) anim.goToAndStop(30, true)
    } catch {
      // Fallback: container stays empty; label still shows.
    }
    return () => {
      anim?.destroy()
    }
  }, [])

  return (
    <div className={`loader ${full ? 'loader--full' : ''} loader--${size}`} role="status" aria-live="polite">
      <div ref={containerRef} className="loader__scene" aria-hidden="true" />
      <p className="loader__label">{label}</p>
    </div>
  )
}
