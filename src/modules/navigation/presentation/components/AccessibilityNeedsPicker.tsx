import {
  AccessibilityProfileOption,
  AccessibilityProfileType,
  accessibilityProfileOptions,
  normalizeAccessibilityProfiles,
} from "../../domain/models/AccessibilityProfile";
import { OptionCard } from "@/shared/components/OptionCard";
import { accessibilityProfileIcons } from "../accessibilityProfileIcons";

export interface AccessibilityNeedsPickerProps {
  readonly name: string;
  readonly legend: string;
  readonly hint?: string;
  readonly selectedProfiles: readonly AccessibilityProfileType[];
  onChange(profiles: AccessibilityProfileType[]): void;
}

export function AccessibilityNeedsPicker({
  name,
  legend,
  hint,
  selectedProfiles,
  onChange,
}: AccessibilityNeedsPickerProps): React.JSX.Element {
  const hintId = hint === undefined ? undefined : `${name}-hint`;

  function toggle(profile: AccessibilityProfileType): void {
    onChange(
      normalizeAccessibilityProfiles(
        selectedProfiles.includes(profile)
          ? selectedProfiles.filter((selected: AccessibilityProfileType): boolean => selected !== profile)
          : [...selectedProfiles, profile],
      ),
    );
  }

  return (
    <fieldset className="option-list" aria-describedby={hintId}>
      <legend className="ui-choice-group__legend">{legend}</legend>
      {hint && (
        <p id={hintId} className="ui-choice-group__hint">
          {hint}
        </p>
      )}
      {accessibilityProfileOptions.map((option: AccessibilityProfileOption): React.JSX.Element => (
        <OptionCard
          key={option.value}
          name={name}
          value={option.value}
          selectionMode="multiple"
          title={option.label}
          description={option.description}
          icon={accessibilityProfileIcons[option.value]}
          isSelected={selectedProfiles.includes(option.value)}
          onSelect={(): void => toggle(option.value)}
        />
      ))}
    </fieldset>
  );
}
