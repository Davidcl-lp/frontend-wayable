import { joinClassNames } from "../utils/joinClassNames";

export interface WheelchairStarProps {
  readonly filled: boolean;
  readonly className?: string;
}

export function WheelchairStar({ filled, className }: WheelchairStarProps): React.JSX.Element {
  return (
    <svg
      className={joinClassNames(
        "wheelchair-star",
        filled ? "wheelchair-star--filled" : "wheelchair-star--empty",
        className,
      )}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="wheelchair-star__shape"
        d="M12 1.6l3.15 6.38 7.04 1.02-5.1 4.97 1.2 7.01L12 17.67l-6.29 3.31 1.2-7.01-5.1-4.97 7.04-1.02z"
      />
      <g className="wheelchair-star__symbol" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11.1" cy="8.15" r="1.05" stroke="none" />
        <path d="M11 9.9v3.1h2.7l1.25 2.35" strokeWidth="1.3" />
        <path d="M9.45 11.55a2.75 2.75 0 1 0 3.45 3.7" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
