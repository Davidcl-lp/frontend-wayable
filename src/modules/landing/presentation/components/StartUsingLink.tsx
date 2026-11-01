"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { FiArrowRight } from "react-icons/fi";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { ButtonSize, ButtonVariant, getButtonClassName } from "@/shared/components/Button";

export interface StartUsingLinkProps {
  readonly href?: string;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly children?: ReactNode;
}

export function StartUsingLink({
  href = "/explorar",
  variant = "primary",
  size = "large",
  children = "Empezar a usar",
}: StartUsingLinkProps): React.JSX.Element {
  const { completeWelcome } = usePreferences();

  return (
    <Link
      href={href}
      className={getButtonClassName({ variant, size })}
      onClick={(): void => completeWelcome()}
    >
      <span className="ui-button__label">{children}</span>
      {variant === "primary" && (
        <span className="ui-button__icon" aria-hidden="true">
          <FiArrowRight />
        </span>
      )}
    </Link>
  );
}
