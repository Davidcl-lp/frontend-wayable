"use client";

import { KeyboardEvent, useState } from "react";
import { MapLocation } from "../../domain/models/MapLocation";

export interface PlaceComboboxOptions {
  readonly fieldId: string;
  readonly suggestions: readonly MapLocation[];
  readonly canShowSuggestions: boolean;
  onChoose(suggestion: MapLocation): void;
}

export interface PlaceComboboxInputProps {
  readonly role: "combobox";
  readonly "aria-autocomplete": "list";
  readonly "aria-expanded": boolean;
  readonly "aria-controls": string | undefined;
  readonly "aria-activedescendant": string | undefined;
  onKeyDown(event: KeyboardEvent<HTMLInputElement>): void;
}

export interface PlaceCombobox {
  readonly isOpen: boolean;
  readonly listboxId: string;
  readonly highlightedIndex: number;
  readonly inputProps: PlaceComboboxInputProps;
  getOptionId(index: number): string;
  choose(suggestion: MapLocation): void;
  reset(): void;
}

export function usePlaceCombobox({
  fieldId,
  suggestions,
  canShowSuggestions,
  onChoose,
}: PlaceComboboxOptions): PlaceCombobox {
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [isDismissed, setIsDismissed] = useState(false);
  const isOpen = canShowSuggestions && !isDismissed;
  const listboxId = `${fieldId}-suggestions`;
  const highlightedSuggestion = isOpen ? suggestions[highlightedIndex] : undefined;

  function getOptionId(index: number): string {
    return `${fieldId}-option-${index}`;
  }

  function choose(suggestion: MapLocation): void {
    setHighlightedIndex(-1);
    onChoose(suggestion);
  }

  function reset(): void {
    setHighlightedIndex(-1);
    setIsDismissed(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === "Escape") {
      if (isOpen) {
        event.preventDefault();
        setIsDismissed(true);
        setHighlightedIndex(-1);
      }
      return;
    }
    if (suggestions.length === 0) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsDismissed(false);
      const offset = event.key === "ArrowDown" ? 1 : -1;
      setHighlightedIndex(
        (index: number): number => (index + offset + suggestions.length) % suggestions.length,
      );
      return;
    }

    if (event.key === "Enter" && highlightedSuggestion !== undefined) {
      event.preventDefault();
      choose(highlightedSuggestion);
    }
  }

  return {
    isOpen,
    listboxId,
    highlightedIndex,
    inputProps: {
      role: "combobox",
      "aria-autocomplete": "list",
      "aria-expanded": isOpen,
      "aria-controls": isOpen ? listboxId : undefined,
      "aria-activedescendant":
        highlightedSuggestion !== undefined ? getOptionId(highlightedIndex) : undefined,
      onKeyDown,
    },
    getOptionId,
    choose,
    reset,
  };
}
