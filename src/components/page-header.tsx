import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
  actions?: ReactNode
}

export function PageHeader({ eyebrow, title, subtitle, actions }: PageHeaderProps) {
  return (
    <header className="page-header stack" style={{ gap: 4 }}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
        <div className="stack" style={{ gap: 2 }}>
          <h1 style={{ margin: 0 }}>{title}</h1>
          {subtitle ? <p className="muted" style={{ margin: 0 }}>{subtitle}</p> : null}
        </div>
        {actions ? <div className="row">{actions}</div> : null}
      </div>
    </header>
  )
}
