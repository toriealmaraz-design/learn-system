import './loader.css'

type LoaderProps = {
  label?: string
  size?: 'sm' | 'md' | 'lg'
  full?: boolean
}

export function Loader({ label = 'Loading...', size = 'md', full = false }: LoaderProps) {
  return (
    <div className={`loader ${full ? 'loader--full' : ''} loader--${size}`} role="status" aria-live="polite">
      <div className="loader__scene" aria-hidden="true">
        <span className="loader__shadow" />
        <span className="loader__dot loader__dot--1" />
        <span className="loader__dot loader__dot--2" />
        <span className="loader__dot loader__dot--3" />
        <span className="loader__spark loader__spark--1" />
        <span className="loader__spark loader__spark--2" />
        <span className="loader__spark loader__spark--3" />
      </div>
      <p className="loader__label">{label}</p>
    </div>
  )
}
