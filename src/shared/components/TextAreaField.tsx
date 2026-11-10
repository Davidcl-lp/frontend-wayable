import { ReactNode, TextareaHTMLAttributes } from "react";
import { joinClassNames } from "../utils/joinClassNames";
import { FieldShell, getHintId } from "./FieldShell";

export interface TextAreaFieldProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly label: string;
  readonly hint?: ReactNode;
  readonly containerClassName?: string;
}

export function TextAreaField({
  label,
  hint,
  containerClassName,
  className,
  id,
  value,
  maxLength,
  ...textAreaProps
}: TextAreaFieldProps): React.JSX.Element {
  const characterCount = typeof value === "string" ? value.length : 0;

  return (
    <FieldShell
      controlId={id}
      label={label}
      hint={hint}
      className={containerClassName}
    >
      <div className="ui-field__control ui-field__control--textarea">
        <textarea
          aria-describedby={getHintId(id, hint)}
          {...textAreaProps}
          id={id}
          value={value}
          maxLength={maxLength}
          className={joinClassNames("ui-field__input", "ui-field__input--textarea", className)}
        />
        {maxLength !== undefined && (
          <span className="ui-field__counter" aria-hidden="true">
            {characterCount}/{maxLength}
          </span>
        )}
      </div>
    </FieldShell>
  );
}
