import { ReactNode } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";

export interface FieldShellProps {
  readonly controlId: string | undefined;
  readonly labelId?: string | undefined;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly hint?: ReactNode;
  readonly error?: string | null | undefined;
  readonly className?: string | undefined;
  readonly children: ReactNode;
}

export function FieldShell({
  controlId,
  labelId,
  label,
  hideLabel = false,
  hint,
  error,
  className,
  children,
}: FieldShellProps): React.JSX.Element {
  return (
    <div className={joinClassNames("ui-field", Boolean(error) && "ui-field--invalid", className)}>
      <label
        id={labelId}
        htmlFor={controlId}
        className={joinClassNames("ui-field__label", hideLabel && "sr-only")}
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="ui-field__error" id={controlId ? `${controlId}-error` : undefined}>
          <FiAlertCircle aria-hidden="true" />
          {error}
        </p>
      )}
      {hint && (
        <p className="ui-field__hint" id={controlId ? `${controlId}-hint` : undefined}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function getHintId(controlId: string | undefined, hint: ReactNode): string | undefined {
  return controlId && hint ? `${controlId}-hint` : undefined;
}

export function getDescriptionIds(
  controlId: string | undefined,
  hint: ReactNode,
  error: string | null | undefined,
): string | undefined {
  if (!controlId) return undefined;
  const ids = [error ? `${controlId}-error` : null, hint ? `${controlId}-hint` : null].filter(
    (id: string | null): id is string => id !== null,
  );
  return ids.length > 0 ? ids.join(" ") : undefined;
}
