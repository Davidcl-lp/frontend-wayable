import { FiAlertCircle } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";
import {
  AccessibilityRatingValue,
  accessibilityRatingMeanings,
  accessibilityRatingScale,
} from "../accessibilityRatingScale";
import { WheelchairStar } from "./WheelchairStar";


const decimalFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });

export interface AccessibilityRatingProps {
  readonly value: number;
  readonly size?: "small" | "medium";
  readonly className?: string;
}

export function AccessibilityRating({
  value,
  size = "medium",
  className,
}: AccessibilityRatingProps): React.JSX.Element {
  return (
    <span
      className={joinClassNames("accessibility-rating", `accessibility-rating--${size}`, className)}
      role="img"
      aria-label={`Accesibilidad: ${decimalFormatter.format(value)} de 5`}
    >
      {accessibilityRatingScale.map((position: number): React.JSX.Element => {
        const fill = Math.min(Math.max(value - (position - 1), 0), 1);
        return (
          <span key={position} className="accessibility-rating__star">
            <WheelchairStar filled={false} />
            {fill > 0 && (
              <span className="accessibility-rating__fill" style={{ width: `${fill * 100}%` }}>
                <WheelchairStar filled />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export interface AccessibilityRatingInputProps {
  readonly name: string;
  readonly legend: string;
  readonly value: AccessibilityRatingValue | null;
  readonly error?: string;
  onChange(value: AccessibilityRatingValue): void;
}

export function AccessibilityRatingInput({
  name,
  legend,
  value,
  error,
  onChange,
}: AccessibilityRatingInputProps): React.JSX.Element {
  const errorId = `${name}-error`;
  return (
    <fieldset
      className="accessibility-rating-input"
      aria-describedby={error === undefined ? undefined : errorId}
    >
      <legend className="ui-field__label">{legend}</legend>
      <div className="accessibility-rating-input__stars">
        {accessibilityRatingScale.map((option: AccessibilityRatingValue): React.JSX.Element => (
          <label key={option} className="accessibility-rating-input__option">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={(): void => onChange(option)}
            />
            <WheelchairStar filled={value !== null && option <= value} />
            <span className="sr-only">
              {option} de 5, {accessibilityRatingMeanings[option]}
            </span>
          </label>
        ))}
      </div>
      <p className="accessibility-rating-input__meaning" aria-hidden="true">
        {value === null ? "Elige de 1 a 5" : accessibilityRatingMeanings[value]}
      </p>
      {error !== undefined && (
        <p id={errorId} className="ui-field__error">
          <FiAlertCircle aria-hidden="true" />
          {error}
        </p>
      )}
    </fieldset>
  );
}
