import type { HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import './card.css'

export function cardClass(interactive = false, extra = '') {
  return ['card', interactive ? 'card--interactive' : '', extra].filter(Boolean).join(' ')
}

type CardProps = HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean
  children: ReactNode
}

export function Card({ interactive, className, children, ...rest }: CardProps) {
  return (
    <div className={cardClass(interactive, className)} {...rest}>
      {children}
    </div>
  )
}

type CardLinkProps = {
  to: string
  className?: string
  children: ReactNode
  'aria-label'?: string
}

export function CardLink({ to, className, children, ...rest }: CardLinkProps) {
  return (
    <Link to={to} className={cardClass(true, className)} {...rest}>
      {children}
    </Link>
  )
}
