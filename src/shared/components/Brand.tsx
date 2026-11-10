import Link from "next/link";
import { joinClassNames } from "../utils/joinClassNames";
import { BrandMark } from "./BrandMark";

export interface BrandProps {
  readonly compact?: boolean;
  readonly tone?: "default" | "inverse";
  readonly href?: string;
  readonly destinationLabel?: string;
}

export function Brand({
  compact = false,
  tone = "default",
  href = "/explorar",
  destinationLabel = "ir a Explorar",
}: BrandProps): React.JSX.Element {
  return (
    <Link
      href={href}
      className={joinClassNames(
        "brand",
        compact && "brand--compact",
        tone === "inverse" && "brand--inverse",
      )}
      aria-label={`Wayable, versión beta solo para Canarias, ${destinationLabel}`}
    >
      <BrandMark className="brand__mark" />
      <span className="brand__name" aria-hidden="true">
        way<span className="brand__name-accent">able</span>
      </span>
      <span className="brand__status" aria-hidden="true">
        Beta · Solo Canarias
      </span>
    </Link>
  );
}
