import { LinkProps } from "next/link";
import { ReactNode } from "react";
import { FiArrowLeft, FiX } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";
import { AssistantEntry } from "./AssistantEntry";
import { ButtonLink } from "./Button";
import { IconButton } from "./IconButton";
import { ScreenHeader } from "./ScreenHeader";

export interface AppHeaderProps {
  readonly title: ReactNode;
  readonly titleId?: string;
  readonly subtitle?: ReactNode;
  readonly backHref?: LinkProps["href"];
  onLeadingAction?(): void;
  readonly leadingKind?: "back" | "close";
  readonly leadingLabel?: string;
  readonly trailing?: ReactNode;
  readonly appearance?: "plain" | "raised";
  readonly children?: ReactNode;
  readonly className?: string;
}

export function AppHeader({
  title,
  titleId,
  subtitle,
  backHref,
  onLeadingAction,
  leadingKind = "back",
  leadingLabel,
  trailing,
  appearance = "plain",
  children,
  className,
}: AppHeaderProps): React.JSX.Element {
  const icon = leadingKind === "close" ? <FiX /> : <FiArrowLeft />;
  const label = leadingLabel ?? (leadingKind === "close" ? "Cerrar" : "Volver");
  let leading: ReactNode = null;

  if (onLeadingAction !== undefined) {
    leading = <IconButton label={label} icon={icon} onClick={onLeadingAction} />;
  } else if (backHref !== undefined) {
    leading = (
      <ButtonLink href={backHref} variant="tonal" hideLabel leadingIcon={icon}>
        {label}
      </ButtonLink>
    );
  }

  return (
    <ScreenHeader
      className={joinClassNames("app-header", `app-header--${appearance}`, className)}
      leading={leading}
      title={title}
      titleId={titleId}
      subtitle={subtitle}
      trailing={
        <span className="app-header__trailing">
          {trailing}
          <AssistantEntry variant="header" />
        </span>
      }
    >
      {children}
    </ScreenHeader>
  );
}
