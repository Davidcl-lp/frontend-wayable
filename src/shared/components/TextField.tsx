import { InputHTMLAttributes, ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";
import { FieldShell, getDescriptionIds } from "./FieldShell";

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  readonly label: string;
  readonly leadingIcon?: ReactNode;
  readonly trailingAction?: ReactNode;
  readonly hideLabel?: boolean;
  readonly hint?: ReactNode;
  readonly error?: string | null | undefined;
  readonly containerClassName?: string;
}

export function TextField({
  label,
  leadingIcon,
  trailingAction,
  hideLabel = false,
  hint,
  error,
  containerClassName,
  className,
  id,
  ...inputProps
}: TextFieldProps): React.JSX.Element {
  return (
    <FieldShell
      controlId={id}
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      className={containerClassName}
    >
      <div className="ui-field__control">
        {leadingIcon && (
          <span className="ui-field__leading" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        <input
          aria-describedby={getDescriptionIds(id, hint, error)}
          aria-invalid={error ? true : undefined}
          {...inputProps}
          id={id}
          className={joinClassNames(
            "ui-field__input",
            Boolean(leadingIcon) && "ui-field__input--with-leading",
            Boolean(trailingAction) && "ui-field__input--with-trailing",
            className,
          )}
        />
        {trailingAction && (
          <span className="ui-field__trailing">{trailingAction}</span>
        )}
      </div>
    </FieldShell>
  );
}
