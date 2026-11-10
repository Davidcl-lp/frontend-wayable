import { ReactNode } from "react";
import { FiCheck } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";

export interface ChoiceOption<Value extends string> {
  readonly value: Value;
  readonly label: string;
  readonly description?: string;
}

export interface ChoiceGroupProps<Value extends string> {
  readonly name: string;
  readonly legend: string;
  readonly hint?: ReactNode;
  readonly options: readonly ChoiceOption<Value>[];
  readonly value: Value | null;
  readonly layout?: "equal" | "wrap" | "grid";
  readonly className?: string;
  onChange(value: Value): void;
}

export function ChoiceGroup<Value extends string>({
  name,
  legend,
  hint,
  options,
  value,
  layout = "equal",
  className,
  onChange,
}: ChoiceGroupProps<Value>): React.JSX.Element {
  return (
    <fieldset className={joinClassNames("ui-choice-group", className)}>
      <legend className="ui-choice-group__legend">{legend}</legend>
      {hint && <p className="ui-choice-group__hint">{hint}</p>}
      <div className={`ui-choice-group__options ui-choice-group__options--${layout}`}>
        {options.map((option: ChoiceOption<Value>): React.JSX.Element => {
          const isSelected = option.value === value;

          return (
            <label
              key={option.value}
              className={joinClassNames("ui-choice", isSelected && "ui-choice--selected")}
            >
              <input
                type="radio"
                className="sr-only"
                name={name}
                value={option.value}
                checked={isSelected}
                onChange={(): void => onChange(option.value)}
              />
              {isSelected && <FiCheck className="ui-choice__check" aria-hidden="true" />}
              <span className="ui-choice__copy">
                <span>{option.label}</span>
                {option.description && <small>{option.description}</small>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export type YesNoValue = "yes" | "no";

export const yesNoOptions: readonly ChoiceOption<YesNoValue>[] = [
  { value: "yes", label: "Sí" },
  { value: "no", label: "No" },
];

export function toYesNo(value: boolean): YesNoValue {
  return value ? "yes" : "no";
}
