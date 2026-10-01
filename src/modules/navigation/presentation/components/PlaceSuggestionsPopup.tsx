"use client";

import { FiLoader, FiMapPin } from "react-icons/fi";
import { IconTile } from "@/shared/components/IconTile";
import { ListItem } from "@/shared/components/ListItem";
import { joinClassNames } from "@/shared/utils/joinClassNames";
import { MapLocation } from "../../domain/models/MapLocation";
import { PlaceCombobox } from "../hooks/usePlaceCombobox";
import { PlaceSuggestionsState } from "../hooks/usePlaceSuggestions";

export interface PlaceSuggestionsPopupProps {
  readonly combobox: PlaceCombobox;
  readonly suggestionsState: PlaceSuggestionsState;
  readonly listLabel: string;
}

export function PlaceSuggestionsPopup({
  combobox,
  suggestionsState,
  listLabel,
}: PlaceSuggestionsPopupProps): React.JSX.Element {
  const suggestions = suggestionsState.suggestions;
  const foundCount =
    combobox.isOpen && suggestionsState.status === "success" ? suggestions.length : 0;

  return (
    <>
            <p className="sr-only" role="status">
        {foundCount > 0
          ? `${foundCount} ${foundCount === 1 ? "lugar encontrado" : "lugares encontrados"}. Usa las flechas arriba y abajo para recorrerlos.`
          : ""}
      </p>

      {combobox.isOpen && (
        <div className="location-suggestions">
          {suggestionsState.status === "loading" && (
            <div className="location-suggestions__status">
              <FiLoader className="spin" aria-hidden="true" />
              Buscando lugares…
            </div>
          )}

          {suggestions.length > 0 && (
            <ul
              className="location-suggestions__list"
              id={combobox.listboxId}
              role="listbox"
              aria-label={listLabel}
            >
              {suggestions.map(
                (suggestion: MapLocation, index: number): React.JSX.Element => (
                  <li
                    key={suggestion.id}
                    id={combobox.getOptionId(index)}
                    role="option"
                    aria-selected={index === combobox.highlightedIndex}
                    className={joinClassNames(
                      "location-suggestion",
                      index === combobox.highlightedIndex && "location-suggestion--highlighted",
                    )}
                    onMouseDown={(event: React.MouseEvent<HTMLLIElement>): void => event.preventDefault()}
                    onClick={(): void => combobox.choose(suggestion)}
                  >
                    <ListItem
                      leading={<IconTile icon={<FiMapPin />} size="small" shape="circle" />}
                      title={suggestion.label}
                      description={suggestion.address}
                    />
                  </li>
                ),
              )}
            </ul>
          )}

          {suggestionsState.message && (
            <p className="location-suggestions__message" role="status">
              {suggestionsState.message}
            </p>
          )}
        </div>
      )}
    </>
  );
}
