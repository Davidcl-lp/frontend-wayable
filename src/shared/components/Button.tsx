import Link, { LinkProps } from "next/link";
import { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";

export type ButtonVariant = "primary" | "secondary" | "tonal" | "ghost" | "surface";
export type ButtonSize = "small" | "medium" | "large";

export interface ButtonAppearance {
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  readonly fullWidth?: boolean | undefined;
  readonly hideLabel?: boolean | undefined;
  readonly leadingIcon?: ReactNode;
  readonly trailingIcon?: ReactNode;
}

interface ButtonClassNameOptions extends ButtonAppearance {
  readonly className?: string | undefined;
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonAppearance {
  readonly isLoading?: boolean;
}

export interface ButtonLinkProps
  extends Omit<
      AnchorHTMLAttributes<HTMLAnchorElement>,
      "href" | "onClick" | "onMouseEnter" | "onTouchStart"
    >,
    ButtonAppearance {
  readonly href: LinkProps["href"];
}

export function getButtonClassName({
  variant = "primary",
  size = "medium",
  fullWidth = false,
  hideLabel = false,
  className,
}: ButtonClassNameOptions): string {
  return joinClassNames(
    "ui-button",
    `ui-button--${variant}`,
    `ui-button--${size}`,
    fullWidth && "ui-button--full-width",
    hideLabel && "ui-button--icon-only",
    className,
  );
}

export function Button({
  variant,
  size,
  fullWidth,
  hideLabel = false,
  isLoading = false,
  leadingIcon,
  trailingIcon,
  children,
  className,
  disabled,
  title,
  type = "button",
  ...buttonProps
}: ButtonProps): React.JSX.Element {
  return (
    <button
      {...buttonProps}
      type={type}
      title={title ?? (hideLabel && typeof children === "string" ? children : undefined)}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={getButtonClassName({ variant, size, fullWidth, hideLabel, className })}
    >
      <ButtonContent
        isLoading={isLoading}
        hideLabel={hideLabel}
        leadingIcon={leadingIcon}
        trailingIcon={trailingIcon}
      >
        {children}
      </ButtonContent>
    </button>
  );
}

export function ButtonLink({
  href,
  variant,
  size,
  fullWidth,
  hideLabel = false,
  leadingIcon,
  trailingIcon,
  children,
  className,
  ...anchorProps
}: ButtonLinkProps): React.JSX.Element {
  return (
    <Link
      {...anchorProps}
      href={href}
      className={getButtonClassName({ variant, size, fullWidth, hideLabel, className })}
    >
      <ButtonContent
        isLoading={false}
        hideLabel={hideLabel}
        leadingIcon={leadingIcon}
        trailingIcon={trailingIcon}
      >
        {children}
      </ButtonContent>
    </Link>
  );
}

interface ButtonContentProps {
  readonly isLoading: boolean;
  readonly hideLabel: boolean;
  readonly leadingIcon?: ReactNode;
  readonly trailingIcon?: ReactNode;
  readonly children?: ReactNode;
}

function ButtonContent({
  isLoading,
  hideLabel,
  leadingIcon,
  trailingIcon,
  children,
}: ButtonContentProps): React.JSX.Element {
  return (
    <>
      {isLoading ? (
        <span className="ui-spinner" aria-hidden="true" />
      ) : (
        leadingIcon && (
          <span className="ui-button__icon" aria-hidden="true">
            {leadingIcon}
          </span>
        )
      )}
      <span className={hideLabel ? "sr-only" : "ui-button__label"}>{children}</span>
      {trailingIcon && !hideLabel && (
        <span className="ui-button__icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </>
  );
}
