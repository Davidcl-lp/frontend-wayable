import { HTMLAttributes, ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";

export type CardTone = "surface" | "soft" | "inverse";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  readonly tone?: CardTone;
  readonly as?: "section" | "div" | "article";
  readonly children: ReactNode;
}

export function Card({
  tone = "surface",
  as: Element = "div",
  className,
  children,
  ...elementProps
}: CardProps): React.JSX.Element {
  return (
    <Element {...elementProps} className={joinClassNames("ui-card", `ui-card--${tone}`, className)}>
      {children}
    </Element>
  );
}
