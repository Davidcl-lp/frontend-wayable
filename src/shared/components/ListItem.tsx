import { ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";

export interface ListItemProps {
  readonly leading?: ReactNode;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly trailing?: ReactNode;
  readonly className?: string;
}

export function ListItem({
  leading,
  title,
  description,
  trailing,
  className,
}: ListItemProps): React.JSX.Element {
  return (
    <span className={joinClassNames("ui-list-item", className)}>
      {leading}
      <span className="ui-list-item__copy">
        <strong>{title}</strong>
        {description && <small>{description}</small>}
      </span>
      {trailing}
    </span>
  );
}
