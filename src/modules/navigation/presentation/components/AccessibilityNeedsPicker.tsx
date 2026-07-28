import {
  AccessibilityProfileOption,
  AccessibilityProfileType,
  accessibilityProfileOptions,
} from "../../domain/models/AccessibilityProfile";
import { OptionCard } from "@/shared/components/OptionCard";
import { accessibilityProfileIcons } from "../accessibilityProfileIcons";

export interface AccessibilityNeedsPickerProps {
  readonly name: string;
  readonly legend: string;
  readonly hint?: string;
  readonly selectedProfile: AccessibilityProfileType | null;
  onChange(profile: AccessibilityProfileType | null): void;
}

export function AccessibilityNeedsPicker({
  name,
  legend,
  hint,
  selectedProfile,
  onChange,
}: AccessibilityNeedsPickerProps): React.JSX.Element {
  const hintId = hint === undefined ? undefined : `${name}-hint`;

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
          isSelected={selectedProfile === option.value}
          onSelect={(): void => onChange(selectedProfile === option.value ? null : option.value)}
        />
      ))}
    </fieldset>
  );
}
