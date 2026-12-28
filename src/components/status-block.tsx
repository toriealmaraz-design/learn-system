import type { ReactNode } from 'react'
import { Icon } from './icon'

interface StatusBlockProps {
  title: string
  message?: string
  tone?: 'default' | 'error' | 'offline' | 'loading'
  action?: ReactNode
}

export function StatusBlock({ title, message, tone = 'default', action }: StatusBlockProps) {
  if (tone === 'loading') {
    return (
      <div className="state-block" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p className="state-block__title">{title}</p>
        {message ? <p>{message}</p> : null}
      </div>
    )
  }
  const icon = tone === 'error' ? 'x' : tone === 'offline' ? 'wifiOff' : 'info'
  return (
    <div
      className={`state-block ${tone === 'error' ? 'state-block--error' : tone === 'offline' ? 'state-block--offline' : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <Icon name={icon} size={28} />
      <p className="state-block__title">{title}</p>
      {message ? <p>{message}</p> : null}
      {action}
    </div>
  )
}
