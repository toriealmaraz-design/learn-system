import './progress-bar.css'

type ProgressBarProps = {
  value: number
  max?: number
  label: string
  tone?: 'brand' | 'success' | 'accent'
  showValue?: boolean
  size?: 'sm' | 'md'
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'brand',
  showValue = false,
  size = 'md',
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1
  const clamped = Math.min(Math.max(value, 0), safeMax)
  const percent = Math.round((clamped / safeMax) * 100)

  return (
    <div className="progress">
      <div className="progress__head">
        <span className="progress__label">{label}</span>
        {showValue ? (
          <span className="progress__value" aria-hidden="true">
            {percent}%
          </span>
        ) : null}
      </div>
      <div
        className={`progress__track progress__track--${size}`}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={`${percent}%`}
      >
        <div className={`progress__fill progress__fill--${tone}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
