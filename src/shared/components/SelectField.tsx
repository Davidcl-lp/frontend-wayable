"use client";

import {
  CSSProperties,
  KeyboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";
import { FieldShell, getHintId } from "./FieldShell";

export interface SelectOption<Value extends string> {
  readonly value: Value;
  readonly label: string;
}

export interface SelectFieldProps<Value extends string> {
  readonly label: string;
  readonly options: readonly SelectOption<Value>[];
  readonly value: Value;
  readonly id?: string;
  readonly leadingIcon?: ReactNode;
  readonly hideLabel?: boolean;
  readonly hint?: ReactNode;
  readonly appearance?: "field" | "floating";
  readonly disabled?: boolean;
  readonly className?: string;
  readonly containerClassName?: string;
  onValueChange(value: Value): void;
}

interface ListboxPlacement {
  readonly style: CSSProperties;
  readonly opensUpward: boolean;
}

const viewportMargin = 8;
const listboxGap = 6;
const listboxMinWidth = 224;
const listboxMaxHeight = 320;
const preferredSpaceBelow = 200;
const typeaheadResetMilliseconds = 600;

function computePlacement(trigger: HTMLElement): ListboxPlacement {
  const rect = trigger.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const width = Math.min(
    Math.max(rect.width, listboxMinWidth),
    viewportWidth - viewportMargin * 2,
  );
  const left = Math.min(
    Math.max(rect.left, viewportMargin),
    viewportWidth - width - viewportMargin,
  );
  const spaceBelow = viewportHeight - rect.bottom - listboxGap - viewportMargin;
  const spaceAbove = rect.top - listboxGap - viewportMargin;
  const opensUpward = spaceBelow < preferredSpaceBelow && spaceAbove > spaceBelow;
  const maxHeight = Math.min(listboxMaxHeight, opensUpward ? spaceAbove : spaceBelow);

  return {
    opensUpward,
    style: {
      left,
      width,
      maxHeight,
      ...(opensUpward
        ? { bottom: viewportHeight - rect.top + listboxGap }
        : { top: rect.bottom + listboxGap }),
    },
  };
}

function findTypeaheadMatch<Value extends string>(
  options: readonly SelectOption<Value>[],
  query: string,
  startIndex: number,
): number {
  const normalizedQuery = query.toLocaleLowerCase("es");

  for (let offset = 1; offset <= options.length; offset += 1) {
    const index = (startIndex + offset) % options.length;
    if (options[index]?.label.toLocaleLowerCase("es").startsWith(normalizedQuery)) {
      return index;
    }
  }

  return -1;
}

export function SelectField<Value extends string>({
  label,
  options,
  value,
  id,
  leadingIcon,
  hideLabel = false,
  hint,
  appearance = "field",
  disabled = false,
  className,
  containerClassName,
  onValueChange,
}: SelectFieldProps<Value>): React.JSX.Element {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const listboxId = `${controlId}-listbox`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const typeaheadRef = useRef<{ query: string; timeout: number | undefined }>({
    query: "",
    timeout: undefined,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [placement, setPlacement] = useState<ListboxPlacement | null>(null);

  const selectedIndex = options.findIndex(
    (option: SelectOption<Value>): boolean => option.value === value,
  );
  const selectedOption = options[selectedIndex];
  const getOptionId = (index: number): string => `${controlId}-option-${index}`;

  const updatePlacement = useCallback((): void => {
    if (triggerRef.current) {
      setPlacement(computePlacement(triggerRef.current));
    }
  }, []);

  function open(initialIndex: number = selectedIndex): void {
    if (disabled || options.length === 0) {
      return;
    }
    setActiveIndex(initialIndex >= 0 ? initialIndex : 0);
    setIsOpen(true);
  }

  function close(): void {
    setIsOpen(false);
    setPlacement(null);
  }

  function commit(index: number): void {
    const option = options[index];
    if (option !== undefined && option.value !== value) {
      onValueChange(option.value);
    }
    close();
  }

  function moveActive(index: number): void {
    setActiveIndex(Math.min(Math.max(index, 0), options.length - 1));
  }

  function handleTypeahead(character: string): void {
    const typeahead = typeaheadRef.current;
    window.clearTimeout(typeahead.timeout);
    typeahead.query += character;
    typeahead.timeout = window.setTimeout((): void => {
      typeahead.query = "";
    }, typeaheadResetMilliseconds);

    const currentIndex = isOpen ? activeIndex : selectedIndex;
    const startIndex = typeahead.query.length === 1 ? currentIndex : currentIndex - 1;
    const matchIndex = findTypeaheadMatch(options, typeahead.query, startIndex);
    if (matchIndex < 0) {
      return;
    }

    if (isOpen) {
      setActiveIndex(matchIndex);
    } else if (options[matchIndex] !== undefined) {
      onValueChange(options[matchIndex].value);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    const isPrintableCharacter =
      event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        open();
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        open(event.key === "Home" ? 0 : options.length - 1);
      } else if (isPrintableCharacter) {
        handleTypeahead(event.key);
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(activeIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (event.altKey) {
          commit(activeIndex);
        } else {
          moveActive(activeIndex - 1);
        }
        break;
      case "Home":
      case "PageUp":
        event.preventDefault();
        moveActive(event.key === "Home" ? 0 : activeIndex - 10);
        break;
      case "End":
      case "PageDown":
        event.preventDefault();
        moveActive(event.key === "End" ? options.length - 1 : activeIndex + 10);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (event.key === " " && typeaheadRef.current.query !== "") {
          handleTypeahead(event.key);
        } else {
          commit(activeIndex);
        }
        break;
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        close();
        break;
      case "Tab":
        commit(activeIndex);
        break;
      default:
        if (isPrintableCharacter) {
          handleTypeahead(event.key);
        }
    }
  }

  useLayoutEffect((): (() => void) | undefined => {
    if (!isOpen) {
      return undefined;
    }

    updatePlacement();
    window.addEventListener("resize", updatePlacement);
    window.addEventListener("scroll", updatePlacement, true);
    return (): void => {
      window.removeEventListener("resize", updatePlacement);
      window.removeEventListener("scroll", updatePlacement, true);
    };
  }, [isOpen, updatePlacement]);

  useEffect((): (() => void) | undefined => {
    if (!isOpen) {
      return undefined;
    }

    function handlePointerDown(event: PointerEvent): void {
      const target = event.target;
      if (
        target instanceof Node &&
        !triggerRef.current?.contains(target) &&
        !listboxRef.current?.contains(target)
      ) {
        setIsOpen(false);
        setPlacement(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return (): void => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  useEffect((): void => {
    if (!isOpen || activeIndex < 0) {
      return;
    }
    document.getElementById(getOptionId(activeIndex))?.scrollIntoView({ block: "nearest" });
  }, [isOpen, activeIndex, placement]);

  useEffect((): (() => void) => {
    const typeahead = typeaheadRef.current;
    return (): void => window.clearTimeout(typeahead.timeout);
  }, []);

  const hintId = getHintId(controlId, hint);
  const labelId = `${controlId}-label`;

  return (
    <FieldShell
      controlId={controlId}
      labelId={labelId}
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      className={joinClassNames(
        "ui-select",
        appearance === "floating" && "ui-field--floating",
        containerClassName,
      )}
    >
      <div className="ui-field__control">
        {leadingIcon && (
          <span className="ui-field__leading" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        <button
          ref={triggerRef}
          type="button"
          id={controlId}
          role="combobox"
          aria-labelledby={labelId}
          aria-describedby={hintId}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={isOpen && activeIndex >= 0 ? getOptionId(activeIndex) : undefined}
          disabled={disabled}
          className={joinClassNames(
            "ui-field__input",
            "ui-field__input--select",
            "ui-select__trigger",
            Boolean(leadingIcon) && "ui-field__input--with-leading",
            className,
          )}
          onClick={(): void => (isOpen ? close() : open())}
          onKeyDown={handleKeyDown}
          onBlur={(event): void => {
            if (!listboxRef.current?.contains(event.relatedTarget)) {
              close();
            }
          }}
        >
          <span className="ui-select__value">
            {selectedOption?.label ?? ""}
          </span>
        </button>
        <FiChevronDown
          className={joinClassNames("ui-field__chevron", isOpen && "ui-select__chevron--open")}
          aria-hidden="true"
        />
      </div>
      {isOpen &&
        createPortal(
          <ul
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            tabIndex={-1}
            className={joinClassNames(
              "ui-select__listbox",
              placement?.opensUpward && "ui-select__listbox--upward",
            )}
            style={placement?.style ?? { visibility: "hidden" }}
            onPointerDown={(event): void => event.preventDefault()}
          >
            {options.map(
              (option: SelectOption<Value>, index: number): React.JSX.Element => {
                const isSelected = index === selectedIndex;
                return (
                  <li
                    key={option.value}
                    id={getOptionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    className={joinClassNames(
                      "ui-select__option",
                      index === activeIndex && "ui-select__option--active",
                    )}
                    onPointerMove={(): void => setActiveIndex(index)}
                    onClick={(): void => {
                      commit(index);
                      triggerRef.current?.focus();
                    }}
                  >
                    <span className="ui-select__option-label">{option.label}</span>
                    {isSelected && <FiCheck className="ui-select__check" aria-hidden="true" />}
                  </li>
                );
              },
            )}
          </ul>,
          document.body,
        )}
    </FieldShell>
  );
}
