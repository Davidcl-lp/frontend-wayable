import { ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";
import { Tone } from "./Tone";

export interface BadgeProps {
  readonly tone?: Tone | "surface";
  readonly icon?: ReactNode;
  readonly className?: string;
  readonly title?: string;
  readonly children: ReactNode;
}

export function Badge({
  tone = "brand",
  icon,
  className,
  title,
  children,
}: BadgeProps): React.JSX.Element {
  return (
    <span className={joinClassNames("ui-badge", `ui-badge--${tone}`, className)} title={title}>
      {icon && (
        <span className="ui-badge__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
