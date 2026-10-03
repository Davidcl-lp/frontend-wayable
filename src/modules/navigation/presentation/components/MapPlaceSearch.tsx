"use client";

import { useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { IconButton } from "@/shared/components/IconButton";
import { TextField } from "@/shared/components/TextField";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { SearchPlacesService } from "../../application/services/SearchPlacesService";
import { MapLocation } from "../../domain/models/MapLocation";
import { usePlaceCombobox } from "../hooks/usePlaceCombobox";
import { usePlaceSuggestions } from "../hooks/usePlaceSuggestions";
import { PlaceSuggestionsPopup } from "./PlaceSuggestionsPopup";

export interface MapPlaceSearchProps {
  readonly id: string;
  readonly label: string;
  readonly searchPlacesService: SearchPlacesService;
  readonly className?: string;
  onLocationSelect(location: MapLocation): void;
}

export function MapPlaceSearch({
  id,
  label,
  searchPlacesService,
  className,
  onLocationSelect,
}: MapPlaceSearchProps): React.JSX.Element {
  const [query, setQuery] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const isConfirmedSelection = selectedLabel !== null && selectedLabel === query;
  const suggestionsState = usePlaceSuggestions(query, isConfirmedSelection, searchPlacesService);
  const combobox = usePlaceCombobox({
    fieldId: id,
    suggestions: suggestionsState.suggestions,
    canShowSuggestions:
      !isConfirmedSelection && query.trim().length >= 3 && suggestionsState.status !== "idle",
    onChoose(location: MapLocation): void {
      setQuery(location.label);
      setSelectedLabel(location.label);
      onLocationSelect(location);
    },
  });

  function updateQuery(nextQuery: string): void {
    combobox.reset();
    setQuery(nextQuery);
  }

  return (
    <div className={joinClassNames("map-place-search", className)}>
      <TextField
        id={id}
        label={label}
        hideLabel
        placeholder={label}
        value={query}
        autoComplete="off"
        {...combobox.inputProps}
        containerClassName="ui-field--floating"
        leadingIcon={<FiSearch />}
        trailingAction={
          query.length > 0 ? (
            <IconButton
              label="Borrar la búsqueda"
              icon={<FiX />}
              appearance="transparent"
              size="small"
              onClick={(): void => updateQuery("")}
            />
          ) : undefined
        }
        onChange={(event): void => updateQuery(event.currentTarget.value)}
      />

      <PlaceSuggestionsPopup
        combobox={combobox}
        suggestionsState={suggestionsState}
        listLabel={`Sugerencias: ${label.toLocaleLowerCase("es")}`}
      />
    </div>
  );
}
