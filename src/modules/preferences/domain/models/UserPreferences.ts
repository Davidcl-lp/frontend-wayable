
import { AccessibilityProfileType } from "@/modules/navigation/domain/models/AccessibilityProfile";

export const textSizes = ["standard", "large", "extra-large"] as const;

export type TextSize = (typeof textSizes)[number];

export const contrastModes = ["standard", "high"] as const;

export type ContrastMode = (typeof contrastModes)[number];

export interface UserPreferences {
  readonly accessibilityProfiles: readonly AccessibilityProfileType[];
  readonly textSize: TextSize;
  readonly contrast: ContrastMode;
  readonly hasCompletedWelcome: boolean;
}

export const defaultUserPreferences: UserPreferences = {
  accessibilityProfiles: [],
  textSize: "standard",
  contrast: "standard",
  hasCompletedWelcome: false,
};

export function isTextSize(value: unknown): value is TextSize {
  return textSizes.some((textSize: TextSize): boolean => textSize === value);
}

export function isContrastMode(value: unknown): value is ContrastMode {
  return contrastModes.some((contrast: ContrastMode): boolean => contrast === value);
}
