import Link, { LinkProps } from "next/link";
import { ReactNode } from "react";
import { FiChevronRight } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";

export type LinkCardTone = "surface" | "soft" | "warning";

export interface LinkCardProps {
  readonly href: LinkProps["href"];
  readonly icon: ReactNode;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly tone?: LinkCardTone;
  readonly className?: string;
}

export function LinkCard({
  href,
  icon,
  title,
  description,
  tone = "surface",
  className,
}: LinkCardProps): React.JSX.Element {
  return (
    <Link href={href} className={joinClassNames("ui-link-card", `ui-link-card--${tone}`, className)}>
      <span className="ui-link-card__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="ui-link-card__copy">
        <strong>{title}</strong>
        {description && <small>{description}</small>}
      </span>
      <FiChevronRight className="ui-link-card__chevron" aria-hidden="true" />
    </Link>
  );
}
