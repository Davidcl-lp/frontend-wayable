import { joinClassNames } from "../utils/joinClassNames";

export interface RouteIllustrationProps {
  readonly className?: string;
}

const streets = "M-10 52h300M-10 112h260M-10 210h250M68 -10v260M150 -10v260M222 -10v260";

export function RouteIllustration({ className }: RouteIllustrationProps): React.JSX.Element {
  return (
    <svg
      className={joinClassNames("route-illustration", className)}
      viewBox="0 0 342 236"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="route-illustration__ground" width="342" height="236" />
      <path className="route-illustration__water" d="M268 0h74v236h-96c10-46 4-92-6-132C232 62 248 22 268 0Z" />
      <rect className="route-illustration__park" x="28" y="132" width="86" height="62" rx="14" />
      <path className="route-illustration__street-edge" d={streets} />
      <path className="route-illustration__street" d={streets} />
      <path className="route-illustration__route" d="M68 186V112h82V52h72v58" />
      <circle className="route-illustration__origin" cx="68" cy="186" r="9" />
      <circle className="route-illustration__destination" cx="222" cy="110" r="9" />
      <circle className="route-illustration__obstacle" cx="150" cy="80" r="11" />
    </svg>
  );
}
