import { ReactNode } from "react";
import { joinClassNames } from "../utils/joinClassNames";
import { Tone } from "./Tone";

export type IconTileTone = Tone | "brand-solid" | "inverse";
export type IconTileSize = "small" | "medium" | "large";

export interface IconTileProps {
  readonly icon: ReactNode;
  readonly tone?: IconTileTone;
  readonly size?: IconTileSize;
  readonly shape?: "rounded" | "circle";
  readonly className?: string;
}

export function IconTile({
  icon,
  tone = "brand",
  size = "medium",
  shape = "rounded",
  className,
}: IconTileProps): React.JSX.Element {
  return (
    <span
      className={joinClassNames(
        "ui-icon-tile",
        `ui-icon-tile--${tone}`,
        `ui-icon-tile--${size}`,
        `ui-icon-tile--${shape}`,
        className,
      )}
      aria-hidden="true"
    >
      {icon}
    </span>
  );
}
