import { joinClassNames } from "../utils/joinClassNames";
import { Tone } from "./Tone";

export interface ProgressBarProps {
  readonly label: string;
  readonly value: number;
  readonly valueText?: string;
  readonly tone?: Tone | "inverse";
  readonly hideLabel?: boolean;
  readonly className?: string;
}

export function ProgressBar({
  label,
  value,
  valueText,
  tone = "brand",
  hideLabel = false,
  className,
}: ProgressBarProps): React.JSX.Element {
  const boundedValue = Math.min(Math.max(value, 0), 100);
  const displayedValue = valueText ?? `${Math.round(boundedValue)} %`;

  return (
    <div className={joinClassNames("ui-progress", `ui-progress--${tone}`, className)}>
      {!hideLabel && (
        <div className="ui-progress__heading">
          <span>{label}</span>
          <strong>{displayedValue}</strong>
        </div>
      )}
      <div
        className="ui-progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(boundedValue)}
        aria-valuetext={displayedValue}
      >
        <span style={{ width: `${boundedValue}%` }} />
      </div>
    </div>
  );
}
