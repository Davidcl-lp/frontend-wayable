import { ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";

export type AppScreenTone = "soft" | "inverse";

export interface AppScreenProps {
  readonly header?: ReactNode;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly tone?: AppScreenTone;
  readonly layout?: "column" | "bleed";
  readonly className?: string;
  readonly contentClassName?: string;
}

export function AppScreen({
  header,
  children,
  footer,
  tone = "soft",
  layout = "column",
  className,
  contentClassName,
}: AppScreenProps): React.JSX.Element {
  return (
    <div
      className={joinClassNames(
        "app-screen",
        `app-screen--${tone}`,
        `app-screen--${layout}`,
        className,
      )}
    >
      {header}
      <main className={joinClassNames("app-screen__content", contentClassName)}>
        {children}
      </main>
      {footer && (
        <div className="app-screen__dock">
          <div className="app-screen__footer">{footer}</div>
        </div>
      )}
    </div>
  );
}
