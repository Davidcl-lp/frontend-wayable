import { ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";

export interface PageIntroProps {
  readonly eyebrow?: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly headingLevel?: 1 | 2;
  readonly titleId?: string;
  readonly className?: string;
}

export function PageIntro({
  eyebrow,
  title,
  description,
  headingLevel = 1,
  titleId,
  className,
}: PageIntroProps): React.JSX.Element {
  const Heading = headingLevel === 1 ? "h1" : "h2";

  return (
    <div className={joinClassNames("ui-page-intro", className)}>
      {eyebrow && <span className="ui-page-intro__eyebrow">{eyebrow}</span>}
      <Heading id={titleId}>{title}</Heading>
      {description && <p>{description}</p>}
    </div>
  );
}
