import { InputHTMLAttributes, ReactNode } from "react";
import { FiCheck } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> {
  readonly label: ReactNode;
  readonly containerClassName?: string;
}

export function CheckboxField({
  label,
  containerClassName,
  className,
  ...inputProps
}: CheckboxFieldProps): React.JSX.Element {
  return (
    <label className={joinClassNames("ui-checkbox", containerClassName)}>
      <input
        {...inputProps}
        type="checkbox"
        className={joinClassNames("ui-checkbox__input", className)}
      />
      <span className="ui-checkbox__box" aria-hidden="true">
        <FiCheck />
      </span>
      <span className="ui-checkbox__label">{label}</span>
    </label>
  );
}
