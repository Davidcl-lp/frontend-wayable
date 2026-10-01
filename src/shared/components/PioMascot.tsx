import { joinClassNames } from "@/shared/utils/joinClassNames";
import "./pio-mascot.css";

export type PioMood = "happy" | "listening" | "speaking" | "thinking" | "arrived" | "lost" | "sleeping";

export interface PioMascotProps {
  readonly mood?: PioMood;
  readonly size?: string;
  readonly label?: string;
  readonly className?: string;
}

const plumage = "#FFC93C";
const plumageShade = "#DBAD34";
const plumageLight = "#FFE9AE";
const scarf = "#087F62";
const beak = "#F29A2E";
const ink = "#14231F";

export function PioMascot({ mood = "happy", size = "100%", label, className }: PioMascotProps): React.JSX.Element {
  const eyesOpen = mood !== "arrived" && mood !== "sleeping";
  const looksUp = mood === "thinking";
  const pupilY = looksUp ? 80 : 86;

  return (
    <svg
      className={joinClassNames("pio", `pio--${mood}`, className)}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role={label === undefined ? undefined : "img"}
      aria-label={label}
      aria-hidden={label === undefined ? true : undefined}
      focusable="false"
    >
      <ellipse cx="100" cy="188" rx="50" ry="6" fill="#0b3b30" opacity="0.13" />
      <g className="pio__figure">
        <path d="M88 166 L88 180 M81 181 L95 181" fill="none" stroke="#E9862A" strokeWidth="4" strokeLinecap="round" />
        <path d="M112 166 L112 180 M105 181 L119 181" fill="none" stroke="#E9862A" strokeWidth="4" strokeLinecap="round" />
        <path d="M46 126 L16 116 L26 136 L14 150 L50 146 Z" fill={plumageShade} />
        <path d="M90 56 C82 38 96 30 100 46 C102 28 118 30 110 50 C122 40 128 52 114 60 Z" fill={plumage} />
        <ellipse cx="100" cy="112" rx="64" ry="62" fill={plumage} />
        <ellipse cx="106" cy="138" rx="38" ry="30" fill={plumageLight} />
        {mood === "arrived" ? (
          <path className="pio__wing-up" d="M50 104 C30 80 44 58 62 74 C74 86 72 104 58 110 Z" fill={plumageShade} />
        ) : (
          <path d="M52 114 C50 94 74 92 82 110 C88 128 70 146 56 136 C52 132 52 124 52 114 Z" fill={plumageShade} />
        )}
        <path d="M44 104 C74 118 126 118 156 104 L156 116 C126 132 74 132 44 116 Z" fill={scarf} />
        <path d="M126 120 L138 148 L148 141 L136 118 Z" fill="#06644D" />
        <circle cx="130" cy="120" r="6" fill="#0A8F6E" />
        <ellipse cx="72" cy="100" rx="7" ry="4.5" fill="#FF8F9C" opacity="0.75" />
        <ellipse cx="132" cy="100" rx="7" ry="4.5" fill="#FF8F9C" opacity="0.75" />

        {eyesOpen && (
          <g className="pio__eyes">
            <ellipse cx="84" cy={pupilY} rx="7" ry="9" fill={ink} />
            <ellipse cx="120" cy={pupilY} rx="7" ry="9" fill={ink} />
            <circle cx="86.5" cy={pupilY - 4} r="2.8" fill="#fff" />
            <circle cx="122.5" cy={pupilY - 4} r="2.8" fill="#fff" />
          </g>
        )}
        {mood === "arrived" && (
          <g fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round">
            <path d="M76 88 Q84 78 92 88" />
            <path d="M112 88 Q120 78 128 88" />
          </g>
        )}
        {mood === "sleeping" && (
          <g fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round">
            <path d="M76 84 Q84 91 92 84" />
            <path d="M112 84 Q120 91 128 84" />
          </g>
        )}
        {mood === "lost" && (
          <g fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round">
            <path d="M76 70 L91 66" />
            <path d="M113 66 L128 70" />
          </g>
        )}

        <path className="pio__beak-closed" d="M95 94 L109 94 L102 105 Z" fill={beak} />
        {(mood === "speaking" || mood === "arrived") && (
          <g className="pio__beak-open">
            <path d="M94 91 L110 91 L102 99 Z" fill={beak} />
            <path d="M96 102 L108 102 L102 110 Z" fill="#D9741C" />
          </g>
        )}
      </g>

      {mood === "listening" && (
        <g className="pio__waves" fill="none" stroke={scarf} strokeWidth="4" strokeLinecap="round">
          <path d="M170 82 C176 90 176 102 170 110" />
          <path d="M181 72 C191 86 191 106 181 120" />
        </g>
      )}
      {mood === "speaking" && (
        <g className="pio__waves" fill="none" stroke="#2D8DCC" strokeWidth="4" strokeLinecap="round">
          <path d="M170 90 L188 82" />
          <path d="M172 104 L192 104" />
          <path d="M170 118 L186 128" />
        </g>
      )}
      {mood === "thinking" && (
        <g className="pio__dots" fill={scarf}>
          <circle cx="150" cy="44" r="5" />
          <circle cx="166" cy="36" r="6.5" />
          <circle cx="184" cy="26" r="8" />
        </g>
      )}
      {mood === "arrived" && (
        <g className="pio__confetti">
          <rect x="150" y="40" width="7" height="12" rx="2" fill="#2D8DCC" transform="rotate(25 153 46)" />
          <rect x="168" y="62" width="7" height="12" rx="2" fill={scarf} transform="rotate(-20 171 68)" />
          <rect x="30" y="40" width="7" height="12" rx="2" fill="#FF8F9C" transform="rotate(-30 33 46)" />
          <circle cx="176" cy="34" r="4" fill={beak} />
          <circle cx="24" cy="70" r="4" fill="#2D8DCC" />
        </g>
      )}
      {mood === "lost" && (
        <g>
          <text x="152" y="58" fontSize="40" fontWeight="700" fill="#D9741C">
            ?
          </text>
          <path d="M142 74 C138 82 138 86 142 88 C146 86 146 82 142 74 Z" fill="#7CC6F2" />
        </g>
      )}
      {mood === "sleeping" && (
        <g className="pio__zzz" fill={scarf} fontWeight="700">
          <text x="146" y="60" fontSize="20">
            z
          </text>
          <text x="162" y="42" fontSize="26">
            z
          </text>
        </g>
      )}
    </svg>
  );
}
