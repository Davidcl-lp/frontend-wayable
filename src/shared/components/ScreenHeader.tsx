import { ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";

export interface ScreenHeaderProps {
  readonly leading?: ReactNode;
  readonly title: ReactNode;
  readonly titleId?: string | undefined;
  readonly subtitle?: ReactNode;
  readonly trailing?: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string | undefined;
}

export function ScreenHeader({
  leading,
  title,
  titleId,
  subtitle,
  trailing,
  children,
  className,
}: ScreenHeaderProps): React.JSX.Element {
  return (
    <header className={joinClassNames("ui-screen-header", className)}>
      <div className="ui-screen-header__row">
        {leading}
        <div className="ui-screen-header__titles">
          <strong id={titleId}>{title}</strong>
          {subtitle && <span>{subtitle}</span>}
        </div>
        {trailing}
      </div>
      {children}
    </header>
  );
}
