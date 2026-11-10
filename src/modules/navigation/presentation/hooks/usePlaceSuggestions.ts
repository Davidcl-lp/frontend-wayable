"use client";

import { useEffect, useState } from "react";
import { SearchPlacesService } from "../../application/services/SearchPlacesService";
import { MapLocation } from "../../domain/models/MapLocation";

export type SuggestionStatus = "idle" | "loading" | "success" | "error";

export interface PlaceSuggestionsState {
  readonly query: string;
  readonly suggestions: readonly MapLocation[];
  readonly status: SuggestionStatus;
  readonly message: string | null;
}

const initialState: PlaceSuggestionsState = {
  query: "",
  suggestions: [],
  status: "idle",
  message: null,
};

export function usePlaceSuggestions(
  query: string,
  isConfirmedSelection: boolean,
  searchPlacesService: SearchPlacesService,
): PlaceSuggestionsState {
  const [state, setState] = useState<PlaceSuggestionsState>(initialState);
  const normalizedQuery = query.trim();
  const stateMatchesQuery = state.query === normalizedQuery;

  useEffect((): (() => void) | undefined => {
    if (normalizedQuery.length < 3 || isConfirmedSelection) {
      return undefined;
    }

    const abortController = new AbortController();
    const searchTimer = window.setTimeout((): void => {
      setState({
        query: normalizedQuery,
        suggestions: [],
        status: "loading",
        message: null,
      });

      void searchPlacesService
        .execute(normalizedQuery, abortController.signal)
        .then((suggestions: MapLocation[]): void => {
          setState({
            query: normalizedQuery,
            suggestions,
            status: "success",
            message:
              suggestions.length === 0
                ? "No encontramos lugares con ese nombre."
                : null,
          });
        })
        .catch((error: unknown): void => {
          if (abortController.signal.aborted) {
            return;
          }

          setState({
            query: normalizedQuery,
            suggestions: [],
            status: "error",
            message: getErrorMessage(error),
          });
        });
    }, 350);

    return (): void => {
      window.clearTimeout(searchTimer);
      abortController.abort();
    };
  }, [isConfirmedSelection, normalizedQuery, searchPlacesService]);

  return stateMatchesQuery ? state : initialState;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "No se pudo completar la búsqueda.";
}
