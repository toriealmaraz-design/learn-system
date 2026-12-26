import { useEffect, useRef } from 'react'
import lottie, { type AnimationItem } from 'lottie-web'
import animationData from '../assets/brand-loader.lottie.json'
import './loader.css'

type LoaderProps = {
  label?: string
  size?: 'xl' | 'lg' | 'md' | 'sm'
  full?: boolean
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
    } catch {
      // Fallback: container stays empty; label still shows.
    }
    return () => {
      anim?.destroy()
    }
  }, [])

  return (
    <div
      className={`loader ${full ? 'loader--full' : ''} loader--${size}`}
      role="status"
      aria-live="polite"
      aria-label={label}
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9999,
      }}
    >
      <div ref={containerRef} className="loader__scene" aria-hidden="true" style={{ width: '100%', height: '100%' }} />
      <p className="loader__label" style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50)', color: 'var(--on-brand)' }}>{label}</p>
    </div>
  )
}
