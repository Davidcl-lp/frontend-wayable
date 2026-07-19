import { useId } from "react";
import { joinClassNames } from "../utils/joinClassNames";

export interface BrandMarkProps {
  readonly className?: string;
}

export function BrandMark({ className }: BrandMarkProps): React.JSX.Element {
  const maskId = `brand-mark-${useId().replace(/:/g, "")}`;

  return (
    <svg
      className={joinClassNames("brand-mark", className)}
      viewBox="-104 -104 208 278"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-120" y="-120" width="240" height="320">
          <path fill="#fff" d="M-80.9 58.8 A100 100 0 1 1 80.9 58.8 L8.2 158.7 Q0 170 -8.2 158.7 Z" />
          <g stroke="#000" strokeWidth="12" strokeLinecap="round">
            <line x1="0" y1="0" x2="0" y2="-130" />
            <line x1="0" y1="0" x2="-122" y2="44.5" />
            <line x1="0" y1="0" x2="122" y2="44.5" />
          </g>
          <circle r="36" fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <polygon className="brand-mark__mobility" points="0,0 -376,137 -400,-400 0,-400" />
        <polygon className="brand-mark__hearing" points="0,0 0,-400 400,-400 376,137" />
        <polygon className="brand-mark__vision" points="0,0 376,137 400,400 -400,400 -376,137" />
      </g>
      <circle className="brand-mark__center" r="14" />
    </svg>
  );
}
