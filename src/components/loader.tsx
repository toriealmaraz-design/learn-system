import { useEffect, useRef } from 'react'
import lottie, { type AnimationItem } from 'lottie-web'
import animationData from '../assets/brand-loader.lottie.json'
import './loader.css'

type LoaderProps = {
  label?: string
  size?: 'xl' | 'lg' | 'md' | 'sm'
  full?: boolean
}

const SIZE_PX: Record<NonNullable<LoaderProps['size']>, number> = {
  sm: 32,
  md: 48,
  lg: 80,
  xl: 120,
}

export function Loader({ label = 'Loading...', size = 'xl', full = false }: LoaderProps) {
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
      if (anim) anim.setSpeed(1)
    } catch {
      // Fallback: container stays empty; label still shows.
    }
    return () => {
      anim?.destroy()
    }
  }, [])

  const px = SIZE_PX[size]

  return (
    <div
      className={`loader ${full ? 'loader--full' : ''} loader--${size}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div
        ref={containerRef}
        className="loader__scene"
        aria-hidden="true"
        style={{ width: `${px}px`, height: `${px}px` }}
      />
      <p className="loader__label">{label}</p>
    </div>
  )
}
