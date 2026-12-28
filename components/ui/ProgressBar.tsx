type Props = {
  value: number;
  max?: number;
  color?: "navy" | "orange" | "green" | "red";
  showLabel?: boolean;
};

export default function ProgressBar({
  value,
  max = 100,
  color = "orange",
  showLabel = false,
}: Props) {
  const percentage =
    max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <div className="nocfi-progress-wrapper">
      {showLabel && (
        <span className="nocfi-progress-label">
          {Math.round(percentage)}%
        </span>
      )}

      <div
        className="nocfi-progress-track"
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`nocfi-progress-fill ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}