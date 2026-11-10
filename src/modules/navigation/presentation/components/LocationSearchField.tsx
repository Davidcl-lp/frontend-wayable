"use client";

import { ChangeEvent, ReactNode } from "react";
import { FiCrosshair, FiX } from "react-icons/fi";
import { SearchPlacesService } from "../../application/services/SearchPlacesService";
import { MapLocation } from "../../domain/models/MapLocation";
import { Button } from "@/shared/components/Button";
import { IconButton } from "@/shared/components/IconButton";
import { TextField } from "@/shared/components/TextField";
import { usePlaceCombobox } from "../hooks/usePlaceCombobox";
import { usePlaceSuggestions } from "../hooks/usePlaceSuggestions";
import { PlaceSuggestionsPopup } from "./PlaceSuggestionsPopup";

export interface LocationSearchFieldProps {
  readonly fieldId: string;
  readonly label: string;
  readonly placeholder: string;
  readonly query: string;
  readonly location: MapLocation | null;
  readonly isActive: boolean;
  readonly marker: ReactNode;
  readonly searchPlacesService: SearchPlacesService;
  readonly allowCurrentLocation?: boolean;
  readonly isLocating?: boolean;
  readonly autoFocus?: boolean;
  readonly error?: string | undefined;
  onActivate(): void;
  onQueryChange(query: string): void;
  onLocationSelect(location: MapLocation): void;
  onUseCurrentLocation?(): Promise<void>;
}

const minimumQueryLength = 3;

export function LocationSearchField({
  fieldId,
  label,
  placeholder,
  query,
  location,
  isActive,
  marker,
  searchPlacesService,
  allowCurrentLocation = false,
  isLocating = false,
  autoFocus = false,
  error,
  onActivate,
  onQueryChange,
  onLocationSelect,
  onUseCurrentLocation,
}: LocationSearchFieldProps): React.JSX.Element {
  const isConfirmedSelection = location !== null && query === location.label;
  const suggestionsState = usePlaceSuggestions(
    query,
    isConfirmedSelection,
    searchPlacesService,
  );
  const combobox = usePlaceCombobox({
    fieldId,
    suggestions: suggestionsState.suggestions,
    canShowSuggestions:
      isActive &&
      !isConfirmedSelection &&
      query.trim().length >= minimumQueryLength &&
      suggestionsState.status !== "idle",
    onChoose: onLocationSelect,
  });

  function handleInputChange(event: ChangeEvent<HTMLInputElement>): void {
    combobox.reset();
    onQueryChange(event.currentTarget.value);
  }

  function clearQuery(): void {
    combobox.reset();
    onQueryChange("");
  }

  return (
    <div className="location-search">
      <TextField
        id={fieldId}
        label={label}
        value={query}
        placeholder={placeholder}
        autoComplete="off"
        autoFocus={autoFocus}
        error={error}
        hint={`Escribe al menos ${minimumQueryLength} letras y elige una sugerencia con las flechas o tocándola.`}
        {...combobox.inputProps}
        leadingIcon={marker}
        trailingAction={
          query.length > 0 ? (
            <IconButton
              label={`Borrar ${label.toLocaleLowerCase("es")}`}
              icon={<FiX />}
              appearance="transparent"
              size="small"
              onClick={clearQuery}
            />
          ) : undefined
        }
        onFocus={onActivate}
        onChange={handleInputChange}
      />

      {allowCurrentLocation && onUseCurrentLocation && (
        <Button
          variant="ghost"
          size="small"
          className="current-location-action"
          leadingIcon={<FiCrosshair />}
          isLoading={isLocating}
          onClick={(): void => {
            void onUseCurrentLocation();
          }}
        >
          Usar mi ubicación actual
        </Button>
      )}

      <PlaceSuggestionsPopup
        combobox={combobox}
        suggestionsState={suggestionsState}
        listLabel={`Sugerencias para ${label.toLocaleLowerCase("es")}`}
      />
    </div>
  );
}
