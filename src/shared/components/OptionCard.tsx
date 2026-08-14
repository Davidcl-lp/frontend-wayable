import { ReactNode } from "react";
import { FiCheck } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";
import { IconTile } from "./IconTile";

export interface OptionCardProps {
  readonly name: string;
  readonly selectionMode?: "single" | "multiple";
  readonly value: string;
  readonly title: string;
  readonly description?: string;
  readonly icon?: ReactNode;
  readonly isSelected: boolean;
  readonly className?: string;
  onSelect(): void;
}

export function OptionCard({
  name,
  value,
  title,
  description,
  icon,
  isSelected,
  selectionMode = "single",
  className,
  onSelect,
}: OptionCardProps): React.JSX.Element {
  return (
    <label
      className={joinClassNames(
        "ui-option-card",
        isSelected && "ui-option-card--selected",
        className,
      )}
    >
      <input
        type={selectionMode === "multiple" ? "checkbox" : "radio"}
        className="sr-only"
        name={name}
        value={value}
        checked={isSelected}
        onChange={onSelect}
      />
      {icon ? (
        <IconTile icon={icon} tone={isSelected ? "brand-solid" : "brand"} size="medium" />
      ) : (
        <span className="ui-option-card__radio" aria-hidden="true" />
      )}
      <span className="ui-option-card__copy">
        <strong>{title}</strong>
        {description && <small>{description}</small>}
      </span>
      {icon && isSelected && (
        <FiCheck className="ui-option-card__check" aria-hidden="true" />
      )}
    </label>
  );
}
