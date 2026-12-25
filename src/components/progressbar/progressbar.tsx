/** ProgressBar component for Study Portal */
interface ProgressBarProps {
  /** Percentage 0-100 */
  percent: number;
  /** Label text */
  label?: string;
  /** Show percentage text */
  showPercent?: boolean;
  /** Alternative colour for negative/low progress */
  variant?: "positive" | "negative" | "info";
}

/** Renders a horizontal progress bar. */
export function ProgressBar({
  percent,
  label,
  showPercent,
  variant = "positive",
}: ProgressBarProps) {
  const showPercentVal = showPercent !== false;
  const percentValue = Math.max(0, Math.min(100, percent));

  const classes = {
    positive: "progress-bar-positive",
    negative: "progress-bar-negative",
    info: "progress-bar-info",
  };

  return (
    <div className="progress" aria-label={label}>
      <div
        className={`progress-bar ${classes[variant]}`
        }
        style={{ width: `${percentValue}%` }}
        role="progressbar"
        aria-valuenow={percentValue}
        aria-valuemin={0}
        aria-valuemax={100}
      />
      {showPercentVal && (
        <span className="progress-label">
          {label || `${Math.round(percentValue)}%`}
        </span>
      )}
    </div>
  );
}