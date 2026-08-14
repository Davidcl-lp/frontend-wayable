import { ButtonHTMLAttributes, ReactNode } from "react";
import { Button, ButtonSize, ButtonVariant } from "./Button";

export type IconButtonAppearance = "surface" | "tonal" | "transparent";

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  readonly label: string;
  readonly icon: ReactNode;
  readonly appearance?: IconButtonAppearance;
  readonly size?: ButtonSize;
  readonly isLoading?: boolean;
}

const variantByAppearance: Readonly<Record<IconButtonAppearance, ButtonVariant>> = {
  surface: "surface",
  tonal: "tonal",
  transparent: "ghost",
};

export function IconButton({
  label,
  icon,
  appearance = "tonal",
  size = "medium",
  ...buttonProps
}: IconButtonProps): React.JSX.Element {
  return (
    <Button
      {...buttonProps}
      variant={variantByAppearance[appearance]}
      size={size}
      leadingIcon={icon}
      hideLabel
    >
      {label}
    </Button>
  );
}
