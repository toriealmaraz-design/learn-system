import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import './tabs.css'

export type TabItem = {
  id: string
  label: string
  icon?: ReactNode
  badge?: ReactNode
}

type TabsProps = {
  tabs: TabItem[]
  value: string
  onChange: (id: string) => void
  label: string
  idPrefix: string
}

export function Tabs({ tabs, value, onChange, label, idPrefix }: TabsProps) {
  const listRef = useRef<HTMLDivElement>(null)

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.findIndex((tab) => tab.id === value)
    if (index < 0) return
    let next: number
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else return
    event.preventDefault()
    const id = tabs[next].id
    onChange(id)
    const button = listRef.current?.querySelector<HTMLButtonElement>(`#${idPrefix}-tab-${id}`)
    button?.focus()
  }

  return (
    <div ref={listRef} role="tablist" aria-label={label} className="tabs" onKeyDown={handleKeyDown}>
      {tabs.map((tab) => {
        const selected = tab.id === value
        return (
          <button
            key={tab.id}
            id={`${idPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            className={`tabs__tab${selected ? ' tabs__tab--active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge}
          </button>
        )
      })}
    </div>
  )
}

export function TabPanel({
  idPrefix,
  id,
  children,
}: {
  idPrefix: string
  id: string
  children: ReactNode
}) {
  return (
    <div
      role="tabpanel"
      id={`${idPrefix}-panel-${id}`}
      aria-labelledby={`${idPrefix}-tab-${id}`}
      tabIndex={0}
    >
      {children}
    </div>
  )
}
