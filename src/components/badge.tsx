import type { ReactNode } from 'react'

type BadgeTone = 'neutral' | 'brand' | 'accent' | 'success' | 'danger' | 'warn'

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  const cls = tone === 'neutral' ? 'pill' : `pill pill--${tone}`
  return <span className={cls}>{children}</span>
}
